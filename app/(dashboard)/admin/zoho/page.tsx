"use client";

import React, { useCallback, useEffect, useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { zohoRequest } from "@/lib/zohoApi";
import { toast } from "react-hot-toast";
import { FiRefreshCw, FiCheckCircle, FiLayers, FiBox, FiFolder, FiShoppingBag, FiGlobe } from "react-icons/fi";

interface ZohoStatus {
  connected?: boolean;
  scope?: string;
  expiresAt?: string;
  apiDomain?: string;
  hasRefreshToken?: boolean;
}

interface ZohoStore {
  organization_id: string;
  name: string;
  contact_name?: string;
  is_org_active?: boolean;
  is_default_org?: boolean;
  last_synced_at?: string;
}

interface ItemsSyncResponse {
  statusCode?: number;
  statusDescription?: string;
  successMessage?: string;
  data?: {
    organizationId: string;
    savedCount: number;
    items: string[];
  };
  organizationId?: string;
  savedCount?: number;
  items?: string[];
}

interface SyncStats {
  organizationId: string;
  savedCount: number;
  lastSyncAt: string;
  message: string;
}

export interface ZohoSyncAllData {
  stores?: string[];
  categoryCount?: number;
  organizations?: string[];
  productCount?: number;
  message?: string;
  organizationCount?: number;
  itemCount?: number;
}

export interface ZohoSyncAllResponse {
  statusCode?: number;
  statusDescription?: string;
  successMessage?: string;
  data?: ZohoSyncAllData;
  stores?: string[];
  categoryCount?: number;
  organizations?: string[];
  productCount?: number;
  message?: string;
  organizationCount?: number;
  itemCount?: number;
}

interface SyncAllStats {
  organizationId?: string;
  stores?: string[];
  categoryCount?: number;
  organizations?: string[];
  productCount?: number;
  organizationCount?: number;
  itemCount?: number;
  message?: string;
  lastSyncAt: string;
}


export default function ZohoCommercePage() {
  const [status, setStatus] = useState<ZohoStatus | null>(null);
  const [stores, setStores] = useState<ZohoStore[]>([]);
  const [selectedStore, setSelectedStore] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [syncStats, setSyncStats] = useState<SyncStats | null>(null);
  const [syncAllStats, setSyncAllStats] = useState<SyncAllStats | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const nextStatus = await zohoRequest("/status");
      setStatus(nextStatus);
      if (nextStatus.connected) {
        const orgs = await zohoRequest("/organizations");
        const list: ZohoStore[] = orgs.organizations || orgs.data?.organizations || [];
        setStores(list);
        if (typeof window !== "undefined") {
          localStorage.setItem("zoho_organizations", JSON.stringify(list));
        }
        const preferred = list.find((store) => store.is_default_org) || list[0];
        const initialOrgId = preferred?.organization_id || "";
        setSelectedStore((current) => {
          const chosen = current || initialOrgId;
          if (typeof window !== "undefined" && chosen) {
            localStorage.setItem("zoho_organization_id", chosen);
          }
          return chosen;
        });
      } else {
        setStores([]);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not reach the server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (label: string, action: () => Promise<void>) => {
    setBusy(label);
    try {
      await action();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Request failed");
    } finally {
      setBusy("");
    }
  };

  const connect = () =>
    run("connect", async () => {
      const data = await zohoRequest("/connect");
      if (!data.authorizeUrl) {
        throw new Error("Could not start the Zoho connection");
      }
      window.open(data.authorizeUrl, "_blank", "noopener,noreferrer");
      toast.success("Allow access in the Zoho window, then click Refresh status");
    });

  // Main Sync Store Action:
  // 1. POST /organizations/sync with -d '{}'
  // 2. POST /items/sync with -d '{ "organizationId": "..." }'
  const syncStore = (targetOrgId?: string) =>
    run("sync-store", async () => {
      let activeOrgId = targetOrgId || selectedStore;
      let orgSyncResult: any = null;

      try {
        orgSyncResult = await zohoRequest("/organizations/sync", "POST", {});
        const orgList: ZohoStore[] =
          orgSyncResult.organizations ||
          orgSyncResult.data?.organizations ||
          [];

        if (orgList.length > 0) {
          setStores(orgList);
          if (!activeOrgId) {
            const preferred = orgList.find((s) => s.is_default_org) || orgList[0];
            activeOrgId = preferred?.organization_id || "";
            if (activeOrgId) setSelectedStore(activeOrgId);
          }
        }
      } catch (err) {
        console.warn("Organizations sync notice:", err);
      }

      if (!activeOrgId && stores.length > 0) {
        activeOrgId = selectedStore || stores[0]?.organization_id || "";
      }

      if (activeOrgId) {
        const itemSyncResult: ItemsSyncResponse = await zohoRequest("/items/sync", "POST", {
          organizationId: activeOrgId,
        });

        const savedCount =
          itemSyncResult.data?.savedCount ??
          itemSyncResult.savedCount ??
          (Array.isArray(itemSyncResult.data?.items) ? itemSyncResult.data.items.length : 0);

        const successMsg =
          itemSyncResult.successMessage ||
          itemSyncResult.statusDescription ||
          `Store and items synchronized successfully (${savedCount} item${savedCount === 1 ? "" : "s"} saved)`;

        setSyncStats({
          organizationId: activeOrgId,
          savedCount,
          lastSyncAt: new Date().toLocaleTimeString(),
          message: successMsg,
        });

        toast.success(successMsg);
      } else {
        toast.success(
          orgSyncResult?.successMessage ||
          orgSyncResult?.statusDescription ||
          orgSyncResult?.message ||
          "Store synchronized successfully"
        );
      }

      await load();
    });

  // Sync Items for the active store: POST /items/sync with { organizationId }
  const syncItems = (targetOrgId?: string) => {
    const orgId = targetOrgId || selectedStore;
    if (!orgId) {
      toast.error("Please select a store to sync items");
      return;
    }
    return run(`sync-items-${orgId}`, async () => {
      const itemSyncResult: ItemsSyncResponse = await zohoRequest("/items/sync", "POST", {
        organizationId: orgId,
      });

      const savedCount =
        itemSyncResult.data?.savedCount ??
        itemSyncResult.savedCount ??
        (Array.isArray(itemSyncResult.data?.items) ? itemSyncResult.data.items.length : 0);

      const successMsg =
        itemSyncResult.successMessage ||
        itemSyncResult.statusDescription ||
        `Synced ${savedCount} item${savedCount === 1 ? "" : "s"} successfully`;

      setSyncStats({
        organizationId: orgId,
        savedCount,
        lastSyncAt: new Date().toLocaleTimeString(),
        message: successMsg,
      });

      toast.success(successMsg);
    });
  };

  // Sync All resources: POST /zoho/sync with { organizationId }
  const syncAll = (targetOrgId?: string) => {
    const orgId = targetOrgId || selectedStore || (stores[0]?.organization_id ?? "");
    return run("sync-all", async () => {
      const res: ZohoSyncAllResponse = await zohoRequest("/sync", "POST", {
        organizationId: orgId,
      });

      const syncData: ZohoSyncAllData = res?.data || (res as unknown as ZohoSyncAllData);
      const msg =
        syncData?.message ||
        res?.successMessage ||
        res?.statusDescription ||
        "All resources synchronized successfully from Zoho Commerce";

      setSyncAllStats({
        organizationId: orgId,
        stores: syncData?.stores || [],
        categoryCount: syncData?.categoryCount ?? 0,
        organizations: syncData?.organizations || [],
        productCount: syncData?.productCount ?? 0,
        organizationCount: syncData?.organizationCount ?? (syncData?.organizations?.length ?? 0),
        itemCount: syncData?.itemCount ?? 0,
        message: msg,
        lastSyncAt: new Date().toLocaleTimeString(),
      });

      toast.success(msg);
      await load();
    });
  };

  const importProducts = () =>
    run("import", async () => {
      const data = await zohoRequest("/import", "POST", {
        organizationId: selectedStore || undefined,
      });
      toast.success(data.successMessage || data.message || `Imported ${data.imported || 0} product(s)`);
    });

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen font-sans">
      <DashboardSidebar />
      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#111B3C]">Connect Commerce</h1>
            <p className="text-xs text-[#737B8C] mt-1">
              Connect your Zoho Commerce account and sync your catalog.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => syncAll()}
              disabled={!status?.connected || !!busy}
              className="h-10 px-4 rounded-xl bg-[#FF6B35] hover:bg-[#e85a26] text-white text-xs font-bold transition-all shadow-md shadow-[#FF6B35]/20 disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
              title="Sync everything from Zoho Commerce"
            >
              {busy === "sync-all" ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Syncing All...
                </>
              ) : (
                <>
                  <FiLayers className="w-3.5 h-3.5" />
                  Sync All
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => load()}
              disabled={loading || !!busy}
              className="h-10 px-4 rounded-xl border border-[#E5E8EF] bg-white hover:bg-[#F6F8FC] text-[#111B3C] text-xs font-bold transition-all shadow-2xs disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
            >
              <FiRefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#FF6B35]" : ""}`} />
              Refresh Status
            </button>
          </div>
        </div>

        {/* Connection Status Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-2xs mb-8">
          {loading ? (
            <div className="flex items-center gap-3 text-xs text-[#737B8C]">
              <div className="w-4 h-4 border-2 border-[#FF6B35]/30 border-t-[#FF6B35] rounded-full animate-spin" />
              Checking Zoho Commerce connection...
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${status?.connected ? "bg-emerald-500 ring-4 ring-emerald-50" : "bg-[#A3A3A3]"}`} />
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#737B8C]">
                    Integration Status
                  </p>
                </div>
                <p className="text-lg font-bold text-[#111B3C]">
                  {status?.connected ? "Connected to Zoho Commerce" : "Not Connected"}
                </p>
                {status?.scope && (
                  <p className="text-xs text-[#737B8C] mt-1">Authorized Scope: {status.scope}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={connect}
                  disabled={!!busy}
                  className="h-10 px-5 rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white text-xs font-bold transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
                >
                  {busy === "connect" ? "Opening Zoho..." : status?.connected ? "Reconnect Account" : "Connect Zoho Commerce"}
                </button>
                {status?.connected && (
                  <button
                    type="button"
                    onClick={() =>
                      run("disconnect", async () => {
                        await zohoRequest("/disconnect", "POST", {});
                        toast.success("Zoho Commerce disconnected");
                        await load();
                      })
                    }
                    disabled={!!busy}
                    className="h-10 px-4 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs font-bold transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
                  >
                    Disconnect
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Stores Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 mb-5 border-b border-[#E5E8EF]">
            <div>
              <h2 className="text-base font-bold text-[#111B3C]">Connected Stores</h2>
              <p className="text-xs text-[#737B8C] mt-0.5">Manage organizations and synchronize catalog items</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => syncAll()}
                disabled={!status?.connected || !!busy}
                className="h-10 px-4 rounded-xl bg-[#FF6B35] hover:bg-[#e85a26] text-white text-xs font-bold transition-all shadow-md shadow-[#FF6B35]/20 disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
                title="Sync everything from Zoho Commerce"
              >
                {busy === "sync-all" ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Syncing All...
                  </>
                ) : (
                  <>
                    <FiLayers className="w-3.5 h-3.5" />
                    Sync All
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => syncStore()}
                disabled={!status?.connected || !!busy}
                className="h-10 px-4 rounded-xl border border-[#E5E8EF] bg-white hover:bg-[#F6F8FC] text-[#111B3C] text-xs font-bold transition-all shadow-2xs disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
              >
                {busy === "sync-store" ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-[#111B3C]/30 border-t-[#111B3C] rounded-full animate-spin" />
                    Syncing Store & Items...
                  </>
                ) : (
                  <>
                    <FiRefreshCw className="w-3.5 h-3.5" />
                    Sync Store
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => syncItems()}
                disabled={!status?.connected || !selectedStore || !!busy}
                className="h-10 px-4 rounded-xl border border-[#E5E8EF] bg-white hover:bg-[#F6F8FC] text-[#111B3C] text-xs font-bold transition-all shadow-2xs disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
              >
                {busy.startsWith("sync-items") ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-[#111B3C]/30 border-t-[#111B3C] rounded-full animate-spin" />
                    Syncing Items...
                  </>
                ) : (
                  "Sync Items"
                )}
              </button>
              <button
                type="button"
                onClick={importProducts}
                disabled={!status?.connected || !!busy}
                className="h-10 px-4 rounded-xl border border-[#E5E8EF] bg-white hover:bg-[#F6F8FC] text-[#111B3C] text-xs font-bold transition-all shadow-2xs disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
              >
                {busy === "import" ? "Importing..." : "Import Products"}
              </button>
            </div>
          </div>

          {/* Sync All Summary Card */}
          {syncAllStats && (
            <div className="mb-6 p-5 bg-[#F6F8FC] border border-[#E5E8EF] rounded-2xl shadow-2xs animate-in fade-in duration-150">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 mb-3 border-b border-[#E5E8EF]">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#111B3C] text-[#FF6B35] flex items-center justify-center text-xs">
                    <FiLayers />
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-[#111B3C]">Sync All Execution Result</h3>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <FiCheckCircle className="text-xs" />
                    Synced
                  </span>
                  <span className="text-[#737B8C] text-[10px]">
                    Last synced at {syncAllStats.lastSyncAt}
                  </span>
                </div>
              </div>

              {syncAllStats.message && (
                <p className="text-xs text-[#111B3C] font-semibold mb-3 bg-white p-2.5 rounded-xl border border-[#E5E8EF]">
                  {syncAllStats.message}
                </p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                <div className="p-3 bg-white border border-[#E5E8EF] rounded-xl text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#737B8C] block mb-1">Organizations</span>
                  <span className="text-lg font-black text-[#111B3C]">{syncAllStats.organizationCount ?? syncAllStats.organizations?.length ?? 0}</span>
                </div>
                <div className="p-3 bg-white border border-[#E5E8EF] rounded-xl text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#737B8C] block mb-1">Stores</span>
                  <span className="text-lg font-black text-[#111B3C]">{syncAllStats.stores?.length ?? 0}</span>
                </div>
                <div className="p-3 bg-white border border-[#E5E8EF] rounded-xl text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#737B8C] block mb-1">Categories</span>
                  <span className="text-lg font-black text-[#111B3C]">{syncAllStats.categoryCount ?? 0}</span>
                </div>
                <div className="p-3 bg-white border border-[#E5E8EF] rounded-xl text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#737B8C] block mb-1">Products</span>
                  <span className="text-lg font-black text-[#111B3C]">{syncAllStats.productCount ?? 0}</span>
                </div>
                <div className="p-3 bg-white border border-[#E5E8EF] rounded-xl text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#737B8C] block mb-1">Items</span>
                  <span className="text-lg font-black text-[#111B3C]">{syncAllStats.itemCount ?? 0}</span>
                </div>
              </div>
            </div>
          )}

          {/* Sync status alert if recently synced */}
          {syncStats && (
            <div className="mb-5 p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <FiCheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <div>
                  <span className="font-bold text-emerald-950">{syncStats.message}</span>
                  <span className="text-emerald-700 ml-2">
                    ({syncStats.savedCount} items saved &bull; Store ID: {syncStats.organizationId})
                  </span>
                </div>
              </div>
              <div className="text-[11px] text-emerald-600 flex-shrink-0">
                Last synced at {syncStats.lastSyncAt}
              </div>
            </div>
          )}

          {stores.length === 0 ? (
            <div className="text-center py-10 bg-[#F6F8FC] border border-[#E5E8EF] rounded-xl p-6">
              <p className="text-xs text-[#737B8C]">
                No stores linked yet. Connect Zoho Commerce above, grant permissions, and click Sync Store.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#E5E8EF] rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F6F8FC] border-b border-[#E5E8EF] text-[#737B8C] font-bold">
                  <tr>
                    <th className="px-4 py-3 w-14 text-center">Active</th>
                    <th className="px-4 py-3">Store Name</th>
                    <th className="px-4 py-3">Contact / Domain</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E8EF] text-[#111B3C]">
                  {stores.map((store) => (
                    <tr key={store.organization_id} className="hover:bg-[#F6F8FC] transition-colors">
                      <td className="px-4 py-3 text-center">
                        <input
                          type="radio"
                          name="zoho-store"
                          checked={selectedStore === store.organization_id}
                          onChange={() => setSelectedStore(store.organization_id)}
                          className="w-4 h-4 text-[#FF6B35] border-[#E5E8EF] focus:ring-[#FF6B35] accent-[#FF6B35] cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3 font-bold text-[#111B3C]">
                        {store.name}
                        {store.is_default_org ? (
                          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E5E8EF] text-[#111B3C]">
                            Default
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-[#737B8C]">{store.contact_name || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          store.is_org_active ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-600"
                        }`}>
                          {store.is_org_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedStore(store.organization_id);
                            syncStore(store.organization_id);
                          }}
                          disabled={!status?.connected || !!busy}
                          className="h-8 px-3 rounded-lg border border-[#E5E8EF] bg-white hover:bg-[#F6F8FC] text-[#111B3C] text-[11px] font-bold transition-all shadow-2xs disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {busy === "sync-store" && selectedStore === store.organization_id ? (
                            <span className="w-3 h-3 border-2 border-[#111B3C]/30 border-t-[#111B3C] rounded-full animate-spin" />
                          ) : (
                            <FiRefreshCw className="w-3 h-3 text-[#FF6B35]" />
                          )}
                          Sync Store
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
