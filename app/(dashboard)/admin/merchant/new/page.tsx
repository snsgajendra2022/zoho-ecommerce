"use client";

import React, { useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import Link from "next/link";
import { useRouter } from "next/navigation";
import apiClient from "@/lib/api";
import { toast } from "react-hot-toast";
import { FiArrowLeft, FiUserCheck, FiInfo, FiPlus } from "react-icons/fi";

export default function NewMerchantPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    description: "",
    status: "ACTIVE",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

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

    if (!formData.name.trim()) {
      toast.error("Merchant name is required");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiClient.post("/merchants", formData);

      if (!response.ok) {
        throw new Error("Failed to create merchant");
      }

      const data = await response.json().catch(() => ({}));
      toast.success("Merchant created successfully! 🎉");
      router.push(`/admin/merchant/${data.id || ""}`);
    } catch (error) {
      console.error("Error creating merchant:", error);
      toast.error("Failed to create merchant");
    } finally {
      setIsSubmitting(false);
    }
  };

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
              <span className="font-semibold text-[#111B3C]">New Merchant</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#111B3C] text-white flex items-center justify-center text-xs">
                <FiUserCheck />
              </span>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
                Add New Merchant
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Onboard a new official vendor or seller to the marketplace directory.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-2xs">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F5F5F5]">
              <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                <FiInfo className="text-sm" />
              </span>
              <h2 className="text-sm font-bold text-[#111B3C]">Merchant Information</h2>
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
                  placeholder="e.g. Apple Official Store"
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
                  placeholder="vendor@company.com"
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
                  placeholder="+1 (555) 000-0000"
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
                  placeholder="Street Address, Suite, City, State, Country"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  Merchant Description & Notes
                </label>
                <textarea
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs resize-none leading-relaxed"
                  placeholder="Brief summary of product lines, vendor terms, and brand credentials..."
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
                disabled={isSubmitting}
                className="px-5 py-2.5 h-10 inline-flex items-center justify-center gap-2 bg-[#FF6B35] hover:bg-[#E85A26] text-white text-xs font-bold rounded-xl transition-all shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <FiPlus className="text-sm" />
                    <span>Create Merchant</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}