"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FiLayers, FiArrowLeft, FiInfo, FiPlus } from "react-icons/fi";
import DashboardSidebar from "@/components/DashboardSidebar";
import { createCollection } from "@/lib/collectionApi";

const DashboardNewCollectionPage = () => {
  const router = useRouter();
  const [collectionInput, setCollectionInput] = useState({
    name: "",
    collectionName: "",
    handle: "",
    description: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-generate slug/handle from name if user hasn't explicitly customized it
  const handleNameChange = (val: string) => {
    const slug = val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    setCollectionInput((prev) => ({
      ...prev,
      name: val,
      collectionName:
        !prev.collectionName || prev.collectionName === prev.name
          ? val
          : prev.collectionName,
      handle:
        !prev.handle || prev.handle === prev.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
          ? slug
          : prev.handle,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const name = collectionInput.name.trim();
    const collectionName = collectionInput.collectionName.trim() || name;
    const handle = collectionInput.handle.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const description = collectionInput.description.trim();

    if (!name) {
      toast.error("Please enter a collection name");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name,
        collectionName,
        handle,
        description,
      };

      const res = await createCollection(payload);
      const msg =
        res?.successMessage ||
        res?.message ||
        res?.data?.message ||
        "Collection created successfully! 🎉";

      toast.success(msg);
      setTimeout(() => {
        router.push("/admin/collections");
      }, 500);
    } catch (err: any) {
      console.error("Create collection error:", err);
      toast.error(err?.message || "Failed to create collection");
    } finally {
      setIsSubmitting(false);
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
                className="hover:text-[#FF6B35] flex items-center gap-1 transition-colors"
              >
                <FiArrowLeft className="text-xs" />
                <span>Collections</span>
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#111B3C]">New Collection</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#111B3C] text-[#FF6B35] flex items-center justify-center text-xs">
                <FiLayers />
              </span>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
                Create New Collection
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Group products into a collection.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-2xs">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F6F8FC]">
              <span className="p-1.5 rounded-lg bg-[#F6F8FC] text-[#FF6B35]">
                <FiInfo className="text-sm" />
              </span>
              <h2 className="text-sm font-bold text-[#111B3C]">Collection Details</h2>
            </div>

            {/* 2-Column Responsive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  Collection Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Summer Best Sellers 2026"
                  className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white focus:ring-2 focus:ring-[#FF6B35]/10 transition-all shadow-2xs"
                  value={collectionInput.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  Internal Collection Name / Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. summer-best-sellers"
                  className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white focus:ring-2 focus:ring-[#FF6B35]/10 transition-all shadow-2xs"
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

            {/* Handle / Slug */}
            <div>
              <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                Handle / URL Slug
              </label>
              <div className="flex items-center rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] overflow-hidden focus-within:border-[#FF6B35] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#FF6B35]/10 transition-all shadow-2xs">
                <span className="px-3 text-xs text-[#737B8C] border-r border-[#E5E8EF] select-none font-mono">
                  /collections/
                </span>
                <input
                  type="text"
                  placeholder="summer-best-sellers-2026"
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
              <p className="text-[11px] text-[#737B8C] mt-1">
                Unique identifier used in URLs and storefront navigation.
              </p>
            </div>

            {/* Description */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-[#111B3C]">
                  Description <span className="text-[#A3A3A3] font-normal">(Optional)</span>
                </label>
                <span className="text-[11px] text-[#A3A3A3]">
                  {collectionInput.description.length} characters
                </span>
              </div>
              <textarea
                rows={4}
                placeholder="Describe this collection..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white focus:ring-2 focus:ring-[#FF6B35]/10 transition-all shadow-2xs resize-none leading-relaxed"
                value={collectionInput.description}
                onChange={(e) =>
                  setCollectionInput({
                    ...collectionInput,
                    description: e.target.value,
                  })
                }
              />
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-end gap-3 pt-5 border-t border-[#E5E8EF]">
              <Link
                href="/admin/collections"
                className="px-5 py-2.5 h-10 inline-flex items-center justify-center bg-white hover:bg-[#F6F8FC] text-[#111B3C] text-xs font-semibold rounded-xl border border-[#E5E8EF] transition-all shadow-2xs"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 h-10 inline-flex items-center justify-center gap-2 bg-[#FF6B35] hover:bg-[#e85a26] text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-[#FF6B35]/20 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving Collection...</span>
                  </>
                ) : (
                  <>
                    <FiPlus className="text-sm" />
                    <span>Save Collection</span>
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

export default DashboardNewCollectionPage;
