"use client";
import { formatPrice } from "@/lib/money";

import React, { useEffect, useState, use } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import Link from "next/link";
import { useRouter } from "next/navigation";
import apiClient from "@/lib/api";
import { toast } from "react-hot-toast";
import {
  FiArrowLeft,
  FiUserCheck,
  FiInfo,
  FiSave,
  FiTrash2,
  FiPackage,
  FiExternalLink,
} from "react-icons/fi";

interface Product {
  id: string;
  title: string;
  price: number;
  inStock: number;
}

interface Merchant {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  description: string | null;
  status: string;
  products: Product[];
}

interface MerchantDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function MerchantDetailPage({
  params,
}: MerchantDetailPageProps) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    description: "",
    status: "ACTIVE",
  });

  const router = useRouter();

  const fetchMerchant = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/merchants/${id}`);

      if (!response.ok) {
        if (response.status === 404) {
          router.push("/admin/merchant");
          return;
        }
        throw new Error("Failed to fetch merchant");
      }

      const json = await response.json();
      const data = json?.data || json;
      setMerchant(data);
      setFormData({
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
        description: data.description || "",
        status: data.status || "ACTIVE",
      });
    } catch (error) {
      console.error("Error fetching merchant:", error);
      toast.error("Failed to load merchant details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMerchant();
  }, [id]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const response = await apiClient.put(`/merchants/${id}`, formData);

      if (!response.ok) {
        throw new Error("Failed to update merchant");
      }

      toast.success("Merchant updated successfully! 🎉");
      fetchMerchant();
    } catch (error) {
      console.error("Error updating merchant:", error);
      toast.error("Failed to update merchant");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this merchant?")) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await apiClient.delete(`/merchants/${id}`);

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Failed to delete merchant");
      }

      toast.success("Merchant deleted successfully");
      router.push("/admin/merchant");
    } catch (error) {
      console.error("Error deleting merchant:", error);
      toast.error("Failed to delete merchant");
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#F6F8FC] flex justify-start max-w-screen-2xl mx-auto min-h-screen font-sans">
        <DashboardSidebar />
        <div className="flex-1 min-w-0 p-10 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <span className="w-8 h-8 border-3 border-[#111B3C] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold text-[#737B8C]">Loading merchant details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!merchant) {
    return (
      <div className="bg-[#F6F8FC] flex justify-start max-w-screen-2xl mx-auto min-h-screen font-sans">
        <DashboardSidebar />
        <div className="flex-1 min-w-0 p-10 flex items-center justify-center">
          <div className="text-center">
            <p className="text-base font-bold text-[#111B3C]">Merchant Not Found</p>
            <Link
              href="/admin/merchant"
              className="mt-3 inline-block text-xs font-bold text-[#111B3C] underline"
            >
              Back to Merchants
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F6F8FC] flex justify-start max-w-screen-2xl mx-auto min-h-screen font-sans">
      <DashboardSidebar />
      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
          <div>
            <div className="flex items-center gap-2 mb-1.5 text-xs text-[#737B8C]">
              <Link
                href="/admin/merchant"
                className="hover:text-[#111B3C] flex items-center gap-1 transition-colors"
              >
                <FiArrowLeft className="text-xs" />
                <span>Merchants</span>
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#111B3C]">Edit Merchant</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#111B3C] text-white flex items-center justify-center text-xs">
                <FiUserCheck />
              </span>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
                {formData.name || "Merchant Details"}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Merchant ID: <span className="font-mono text-[#111B3C]">{id}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              type="button"
              className="px-4 py-2.5 h-10 text-xs font-bold rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 transition-all shadow-2xs flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <FiTrash2 className="text-sm" />
              <span>{isDeleting ? "Deleting..." : "Delete Merchant"}</span>
            </button>
            <button
              onClick={handleSubmit}
              disabled={isUpdating}
              type="button"
              className="px-5 py-2.5 h-10 text-xs font-bold rounded-xl bg-[#FF6B35] text-white hover:bg-[#E85A26] transition-all shadow-xs flex items-center gap-2 disabled:opacity-50 cursor-pointer"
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
        </div>

        {/* Main Grid: Form Left (2 Cols) + Products Right (1 Col) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Card (2 Cols) */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-2xs">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-[#F5F5F5]">
                <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                  <FiInfo className="text-sm" />
                </span>
                <h2 className="text-sm font-bold text-[#111B3C]">Account Profile</h2>
              </div>

              {/* 2-Column Responsive Grid on Desktop */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Merchant Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Account Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  >
                    <option value="ACTIVE">Active (Authorized)</option>
                    <option value="INACTIVE">Inactive (Pending Review)</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Physical / Business Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Description & Notes
                  </label>
                  <textarea
                    name="description"
                    rows={4}
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Actions Bar */}
              <div className="flex items-center justify-end gap-3 pt-5 border-t border-[#E5E8EF]">
                <Link
                  href="/admin/merchant"
                  className="px-5 py-2.5 h-10 inline-flex items-center justify-center bg-white hover:bg-[#F5F5F5] text-[#111B3C] text-xs font-semibold rounded-xl border border-[#D4D4D4] transition-all shadow-2xs"
                >
                  Cancel
                </Link>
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

          {/* Linked Products Card (1 Col) */}
          <div className="lg:col-span-1 bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#F5F5F5]">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                  <FiPackage className="text-sm" />
                </span>
                <h3 className="text-sm font-bold text-[#111B3C]">Assigned Products</h3>
              </div>
              <span className="text-xs font-bold text-[#737B8C] bg-[#F6F8FC] border border-[#E5E8EF] px-2 py-0.5 rounded-md">
                {merchant.products?.length || 0}
              </span>
            </div>

            {Array.isArray(merchant.products) && merchant.products.length > 0 ? (
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                {merchant.products.map((product) => (
                  <div
                    key={product.id}
                    className="p-3 rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] hover:bg-white transition-colors flex items-center justify-between gap-3 shadow-2xs"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#111B3C] truncate">
                        {product.title}
                      </p>
                      <p className="text-[11px] text-[#737B8C] mt-0.5">
                        {formatPrice(product.price)} • {product.inStock ? "In Stock" : "Out of Stock"}
                      </p>
                    </div>
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="p-1.5 rounded-lg bg-white border border-[#D4D4D4] hover:bg-[#111B3C] hover:text-white transition-colors text-xs flex-shrink-0"
                    >
                      <FiExternalLink />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FiPackage className="text-2xl text-[#A3A3A3] mx-auto mb-2" />
                <p className="text-xs font-medium text-[#737B8C]">No products linked to this merchant</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}