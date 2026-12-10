"use client";

import { DashboardSidebar } from "@/components";
import { useRouter } from "next/navigation";
import React, { useEffect, useState, use } from "react";
import toast from "react-hot-toast";
import { formatCategoryName } from "../../../../../utils/categoryFormating";
import apiClient from "@/lib/api";
import { apiError } from "@/lib/apiError";
import Link from "next/link";
import { FiArrowLeft, FiTag, FiTrash2, FiSave, FiAlertTriangle, FiInfo } from "react-icons/fi";

interface DashboardSingleCategoryProps {
  params: Promise<{ id: string }>;
}

const DashboardSingleCategory = ({ params }: DashboardSingleCategoryProps) => {
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [categoryInput, setCategoryInput] = useState<{
    name: string;
    description?: string;
  }>({
    name: "",
    description: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const deleteCategory = async () => {
    if (!confirm("Are you sure you want to delete this category? All associated products may be affected.")) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await apiClient.delete(`/categories/${id}`);
      if (response.status === 204 || response.ok) {
        toast.success("Category deleted successfully");
        router.push("/admin/categories");
      } else {
        throw new Error(await apiError(response, "There was an error deleting the category"));
      }
    } catch (error: any) {
      toast.error(error?.message || "There was an error deleting category");
    } finally {
      setIsDeleting(false);
    }
  };

  const updateCategory = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!categoryInput.name || categoryInput.name.trim().length === 0) {
      toast.error("Please enter a category name");
      return;
    }

    setIsUpdating(true);
    try {
      const response = await apiClient.put(`/categories/${id}`, {
        name: categoryInput.name.trim(),
        categoryName: categoryInput.name.trim(),
        description: categoryInput.description?.trim() || "",
      });

      if (response.status === 200 || response.ok) {
        toast.success("Category successfully updated");
      } else {
        const errorData = await response.json().catch(() => ({}));
        toast.error(
          response.status === 405
            ? "The server does not support editing categories yet."
            : errorData.error || errorData.errorMessage || "Error updating category"
        );
      }
    } catch (error) {
      console.error("Error updating category:", error);
      toast.error("There was an error while updating category");
    } finally {
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    apiClient
      .get(`/categories/${id}`)
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Category not found");
      })
      .then((data) => {
        const cat = data?.data?.category || data?.data || data;
        if (cat) {
          setCategoryInput({
            name: cat.name || cat.categoryName || "",
            description: cat.description || "",
          });
        }
      })
      .catch(() => {
        toast.error("Failed to load category details");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [id]);

  if (isLoading) {
    return (
      <div className="bg-[#F6F8FC] flex justify-start max-w-screen-2xl mx-auto min-h-screen font-sans">
        <DashboardSidebar />
        <div className="flex-1 min-w-0 p-10 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <span className="w-8 h-8 border-3 border-[#111B3C] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold text-[#737B8C]">Loading category details...</p>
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
                href="/admin/categories"
                className="hover:text-[#111B3C] flex items-center gap-1 transition-colors"
              >
                <FiArrowLeft className="text-xs" />
                <span>Categories</span>
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#111B3C]">Edit Category</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#111B3C] text-white flex items-center justify-center text-xs">
                <FiTag />
              </span>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
                Category Details
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Category ID: <span className="font-mono text-[#111B3C]">{id}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={deleteCategory}
              disabled={isDeleting}
              className="px-4 py-2.5 h-10 text-xs font-bold rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 transition-all shadow-2xs flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <FiTrash2 className="text-sm" />
              <span>{isDeleting ? "Deleting..." : "Delete Category"}</span>
            </button>
            <button
              type="button"
              onClick={() => updateCategory()}
              disabled={isUpdating}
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
                  <span>Update Category</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-2xs space-y-6">
          <form onSubmit={updateCategory} className="space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F5F5F5]">
              <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                <FiInfo className="text-sm" />
              </span>
              <h2 className="text-sm font-bold text-[#111B3C]">Category Details</h2>
            </div>

            {/* 2-Column Responsive Grid on Desktop */}
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Category Name"
                  className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  value={categoryInput.name}
                  onChange={(e) =>
                    setCategoryInput({ ...categoryInput, name: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                Description <span className="text-[#A3A3A3] font-normal">(Optional)</span>
              </label>
              <textarea
                rows={4}
                placeholder="Description of the category..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs resize-none leading-relaxed"
                value={categoryInput.description}
                onChange={(e) =>
                  setCategoryInput({ ...categoryInput, description: e.target.value })
                }
              />
            </div>

            {/* Warning Box */}
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 flex items-start gap-3">
              <FiAlertTriangle className="text-amber-600 text-lg flex-shrink-0 mt-0.5" />
              <div className="text-xs text-amber-800">
                <span className="font-bold">Catalog Dependency Notice:</span>
                <p className="mt-0.5 text-amber-700 leading-relaxed">
                  Modifying this category will update the live catalog view. Deleting this category will remove it from all storefront filters and linked products.
                </p>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-end gap-3 pt-5 border-t border-[#E5E8EF]">
              <Link
                href="/admin/categories"
                className="px-5 py-2.5 h-10 inline-flex items-center justify-center bg-white hover:bg-[#F5F5F5] text-[#111B3C] text-xs font-semibold rounded-xl border border-[#D4D4D4] transition-all shadow-2xs"
              >
                Back to Categories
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
                    <span>Update Category</span>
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

export default DashboardSingleCategory;
