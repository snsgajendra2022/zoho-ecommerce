"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FiLayers, FiArrowLeft, FiInfo, FiSave } from "react-icons/fi";
import DashboardSidebar from "@/components/DashboardSidebar";
import { getCollections } from "@/lib/collectionApi";
import apiClient from "@/lib/api";
import { apiError } from "@/lib/apiError";

interface DashboardSingleCollectionProps {
  params: Promise<{ id: string }>;
}

const DashboardSingleCollectionPage = ({ params }: DashboardSingleCollectionProps) => {
  const resolvedParams = use(params);
  const id = decodeURIComponent(resolvedParams.id);
  const router = useRouter();

  const [collectionInput, setCollectionInput] = useState({
    name: "",
    collectionName: "",
    handle: "",
    description: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    getCollections()
      .then((list) => {
        const found = list.find(
          (c) =>
            c.id === id ||
            c.handle === id ||
            c.name?.toLowerCase() === id.toLowerCase() ||
            c.collectionName?.toLowerCase() === id.toLowerCase()
        );
        if (found) {
          setCollectionInput({
            name: found.name || "",
            collectionName: found.collectionName || found.name || "",
            handle: found.handle || found.name?.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "",
            description: found.description || "",
          });
        } else {
          setCollectionInput({
            name: id,
            collectionName: id,
            handle: id.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            description: "",
          });
        }
      })
      .catch((err) => {
        console.error("Load collection error:", err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [id]);

  const handleDelete = async () => {
    if (!confirm("Delete this collection permanently? This cannot be undone.")) return;
    const res = await apiClient.delete(`/collections/${encodeURIComponent(id)}`, { authType: "seller" });
    if (res.ok) {
      toast.success("Collection deleted");
      router.push("/admin/collections");
    } else {
      toast.error(await apiError(res, "Failed to delete collection"));
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectionInput.name.trim()) {
      toast.error("Please enter a collection name");
      return;
    }

    setIsUpdating(true);
    try {
      // Never POST here: that creates a second collection instead of updating this one.
      const res = await apiClient.put(`/collections/${encodeURIComponent(id)}`, {
        name: collectionInput.name.trim(),
        collectionName: collectionInput.collectionName.trim() || collectionInput.name.trim(),
        handle: collectionInput.handle.trim(),
        description: collectionInput.description.trim(),
      });
      if (!res.ok) throw new Error(await apiError(res, "Failed to update collection"));
      toast.success("Collection updated successfully! 🎉");
      setTimeout(() => {
        router.push("/admin/collections");
      }, 500);
    } catch (err: any) {
      toast.error(err?.message || "Failed to update collection");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen font-sans">
      <DashboardSidebar />
      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
          <div>
            <div className="flex items-center gap-2 mb-1.5 text-xs text-[#737B8C]">
              <Link
                href="/admin/collections"
                className="hover:text-[#111B3C] flex items-center gap-1 transition-colors"
              >
                <FiArrowLeft className="text-xs" />
                <span>Collections</span>
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#111B3C] truncate max-w-xs">{id}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#111B3C] text-white flex items-center justify-center text-xs">
                <FiLayers />
              </span>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
                {isLoading ? "Loading Collection..." : collectionInput.name || "Edit Collection"}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Update collection settings, metadata, and handle identifiers.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-2xs">
          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F5F5F5]">
              <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                <FiInfo className="text-sm" />
              </span>
              <h2 className="text-sm font-bold text-[#111B3C]">Collection Details</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  Collection Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  value={collectionInput.name}
                  onChange={(e) =>
                    setCollectionInput({
                      ...collectionInput,
                      name: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  Collection Code
                </label>
                <input
                  type="text"
                  className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  value={collectionInput.collectionName}
                  onChange={(e) =>
                    setCollectionInput({
                      ...collectionInput,
                      collectionName: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                Handle / URL Slug
              </label>
              <div className="flex items-center rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] overflow-hidden focus-within:border-[#111B3C] focus-within:bg-white transition-all shadow-2xs">
                <span className="px-3 text-xs text-[#737B8C] border-r border-[#E5E8EF] select-none font-mono">
                  /collections/
                </span>
                <input
                  type="text"
                  className="w-full px-3.5 py-2.5 h-10 text-sm bg-transparent text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none font-mono text-xs"
                  value={collectionInput.handle}
                  onChange={(e) =>
                    setCollectionInput({
                      ...collectionInput,
                      handle: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-[#111B3C]">Description</label>
                <span className="text-[11px] text-[#A3A3A3]">
                  {collectionInput.description.length} characters
                </span>
              </div>
              <textarea
                rows={4}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs resize-none leading-relaxed"
                value={collectionInput.description}
                onChange={(e) =>
                  setCollectionInput({
                    ...collectionInput,
                    description: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-5 border-t border-[#E5E8EF]">
              <Link
                href="/admin/collections"
                className="px-5 py-2.5 h-10 inline-flex items-center justify-center bg-white hover:bg-[#F5F5F5] text-[#111B3C] text-xs font-semibold rounded-xl border border-[#D4D4D4] transition-all shadow-2xs"
              >
                Back to Collections
              </Link>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2.5 h-10 text-xs font-bold rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 cursor-pointer"
              >
                Delete
              </button>
              <button
                type="submit"
                disabled={isUpdating}
                className="px-5 py-2.5 h-10 inline-flex items-center justify-center gap-2 bg-[#FF6B35] hover:bg-[#E85A26] text-white text-xs font-bold rounded-xl transition-all shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {isUpdating ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <FiSave className="text-sm" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DashboardSingleCollectionPage;
