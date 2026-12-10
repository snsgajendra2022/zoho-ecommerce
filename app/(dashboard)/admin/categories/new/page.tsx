"use client";

import DashboardSidebar from "@/components/DashboardSidebar";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import apiClient from "@/lib/api";
import { FiFolderPlus, FiArrowLeft, FiInfo, FiTag } from "react-icons/fi";
import Link from "next/link";

const DashboardNewCategoryPage = () => {
  const router = useRouter();
  const [categoryInput, setCategoryInput] = useState({
    name: "",
    description: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const addNewCategory = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const name = categoryInput.name.trim();
    const description = categoryInput.description.trim();

    if (!name) {
      toast.error("Please enter a category name");
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        name,
        categoryName: name,
        description: description || "",
      };

      const response = await apiClient.post(`/categories`, payload);
      const data = await response.json().catch(() => ({}));

      if (
        response.ok ||
        response.status === 201 ||
        data.statusCode === 0 ||
        data.statusCode === 200
      ) {
        toast.success(data.successMessage || "Category added successfully! 🎉");
        setCategoryInput({
          name: "",
          description: "",
        });
        setTimeout(() => {
          router.push("/admin/categories");
        }, 600);
      } else {
        toast.error(
          data.error || data.statusDescription || "Failed to create category"
        );
      }
    } catch (error) {
      console.error("Error creating category:", error);
      toast.error("There was an error while creating category");
    } finally {
      setIsLoading(false);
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
                href="/admin/categories"
                className="hover:text-[#111B3C] flex items-center gap-1 transition-colors"
              >
                <FiArrowLeft className="text-xs" />
                <span>Categories</span>
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#111B3C]">New Category</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#111B3C] text-[#FF6B35] flex items-center justify-center text-xs shadow-xs">
                <FiTag />
              </span>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
                Create New Category
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Organize your products with a new category.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-xs">
          <form onSubmit={addNewCategory} className="space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-[#E5E8EF]">
              <span className="p-1.5 rounded-lg bg-[#F6F8FC] text-[#FF6B35]">
                <FiInfo className="text-sm" />
              </span>
              <h2 className="text-sm font-bold text-[#111B3C]">Category Details</h2>
            </div>

            {/* 2-Column Responsive Grid on Desktop */}
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  Category Name <span className="text-[#FF6B35]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Smart Watches & Wearables"
                  className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#737B8C] focus:outline-none focus:border-[#111B3C] focus:bg-white transition-all shadow-2xs"
                  value={categoryInput.name}
                  onChange={(e) => setCategoryInput({ ...categoryInput, name: e.target.value })}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-[#111B3C]">
                  Description <span className="text-[#737B8C] font-normal">(Optional)</span>
                </label>
                <span className="text-[11px] text-[#737B8C]">
                  {categoryInput.description.length} characters
                </span>
              </div>
              <textarea
                rows={4}
                placeholder="Detailed description of the category..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#737B8C] focus:outline-none focus:border-[#111B3C] focus:bg-white transition-all shadow-2xs resize-none leading-relaxed"
                value={categoryInput.description}
                onChange={(e) =>
                  setCategoryInput({
                    ...categoryInput,
                    description: e.target.value,
                  })
                }
              />
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-end gap-3 pt-5 border-t border-[#E5E8EF]">
              <Link
                href="/admin/categories"
                className="px-5 py-2.5 h-10 inline-flex items-center justify-center bg-white hover:bg-[#F6F8FC] text-[#111B3C] text-xs font-semibold rounded-xl border border-[#E5E8EF] transition-all shadow-2xs"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center font-bold rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white transition-colors shadow-xs cursor-pointer px-5 py-2.5 h-10 inline-flex items-center justify-center gap-2 text-white text-xs font-bold rounded-xl shadow-subtle active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <FiFolderPlus className="text-sm" />
                    <span>Save Category</span>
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

export default DashboardNewCategoryPage;
