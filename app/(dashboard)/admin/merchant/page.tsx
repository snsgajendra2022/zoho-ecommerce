"use client";
import React, { useEffect, useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import Link from "next/link";
import apiClient from "@/lib/api";
import { toast } from "react-hot-toast";

interface Merchant {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  description: string | null;
  status: string;
  products: any[];
}

export default function MerchantPage() {
  const [merchants, setMerchants] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMerchants = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/merchants");
      if (response.ok) {
        const data = await response.json();
        let list: any[] = [];
        if (Array.isArray(data?.data?.merchants)) {
          list = data.data.merchants;
        } else if (Array.isArray(data?.merchants)) {
          list = data.merchants;
        } else if (Array.isArray(data?.data)) {
          list = data.data;
        } else if (Array.isArray(data)) {
          list = data;
        }
        setMerchants(list);
      }
    } catch (error) {
      setMerchants([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMerchants();
  }, []);

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen font-sans">
      <DashboardSidebar />
      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Merchants</h1>
          <Link
            href="/admin/merchant/new"
            className="bg-[#FF6B35] text-white px-5 py-2 text-xs font-semibold rounded-lg hover:bg-[#E85A26] transition-all shadow-subtle"
          >
            Add Merchant
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E8EF] shadow-sm p-6">
          {loading ? (
            <div className="text-center py-10 text-xs text-[#737B8C]">Loading merchants...</div>
          ) : merchants.length > 0 ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E5E8EF] text-xs font-semibold text-[#737B8C] uppercase tracking-wider">
                  <th className="py-3 text-left">Name</th>
                  <th className="py-3 text-left">Email</th>
                  <th className="py-3 text-left">Status</th>
                  <th className="py-3 text-left">Products</th>
                  <th className="py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E8EF]">
                {merchants.map((merchant) => (
                  <tr key={merchant.id} className="hover:bg-[#F6F8FC]">
                    <td className="py-3.5 font-medium text-[#111B3C]">{merchant.name}</td>
                    <td className="py-3.5 text-[#737B8C]">{merchant.email || "N/A"}</td>
                    <td className="py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                          merchant.status === "ACTIVE"
                            ? "bg-[#F5F5F5] text-[#111B3C] border-[#E5E8EF]"
                            : "bg-[#F6F8FC] text-[#737B8C] border-[#E5E8EF]"
                        }`}
                      >
                        {merchant.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-[#111B3C] font-medium">{merchant.products.length}</td>
                    <td className="py-3.5">
                      <Link
                        href={`/admin/merchant/${merchant.id}`}
                        className="text-[#111B3C] font-semibold hover:underline mr-3 text-xs"
                      >
                        View
                      </Link>
                      <Link
                        href={`/admin/merchant/${merchant.id}`}
                        className="text-[#737B8C] hover:text-[#111B3C] hover:underline text-xs"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-10">No merchants found</div>
          )}
        </div>
      </div>
    </div>
  );
}