// *********************
// Role of the component: Bulk upload products page for admin dashboard
// Name of the component: BulkUpload.tsx
// Developer: Aleksandar Kuzmanovic (modified)
// Version: 1.0
// Component call: <BulkUpload />
// Input parameters: no input parameters
// Output: bulk upload page for admin dashboard
// *********************

"use client";
import DashboardSidebar from "@/components/DashboardSidebar";
import BulkUploadHistory from "@/components/BulkUploadHistory";
import React, { useState, useRef } from "react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api";
import config from "@/lib/config";
import {
  FaFileUpload,
  FaDownload,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";

interface UploadResult {
  success: boolean;
  message: string;
  details?: {
    processed: number;
    successful: number;
    failed: number;
    errors?: string[];
  };
}

const BulkUploadPage = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (
        droppedFile.type === "text/csv" ||
        droppedFile.name.endsWith(".csv")
      ) {
        setFile(droppedFile);
        setUploadResult(null);
      } else {
        toast.error("Please upload a CSV file");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (
        selectedFile.type === "text/csv" ||
        selectedFile.name.endsWith(".csv")
      ) {
        setFile(selectedFile);
        setUploadResult(null);
      } else {
        toast.error("Please upload a CSV file");
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a CSV file first");
      return;
    }

    setUploading(true);
    setUploadResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await apiClient.request("/bulk-upload", {
        method: "POST",
        body: formData,
      });

      if (response.status === 401 && typeof window !== "undefined") {
        localStorage.removeItem("access_token");
        localStorage.removeItem("userLoginId");
        sessionStorage.removeItem("access_token");
        toast.error("Unauthorized: Session expired. Please log in again.");
        window.location.href = "/login?expired=true";
        return;
      }

      const data = await response.json();

      if (response.ok) {
        setUploadResult({
          success: true,
          message: data.message || "Products uploaded successfully!",
          details: data.details,
        });
        toast.success("Bulk upload completed!");
        setFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      } else {
        setUploadResult({
          success: false,
          message: data.error || "Upload failed",
          details: data.details,
        });
        toast.error(data.error || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      setUploadResult({
        success: false,
        message: "Network error occurred during upload",
      });
      toast.error("Network error occurred");
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    const csvContent = `title,price,manufacturer,inStock,mainImage,description,slug,categoryId
Sample Product,99.99,Sample Manufacturer,10,https://example.com/image.jpg,Sample description,sample-product,category-uuid
Another Product,149.99,Another Manufacturer,5,https://example.com/image2.jpg,Another description,another-product,category-uuid`;

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "product-template.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    toast.success("Template downloaded!");
  };

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen font-sans">
      <DashboardSidebar />
      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#111B3C]">
                Bulk Upload Products
              </h1>
              <p className="text-xs text-[#737B8C] mt-1">
                Import product catalog data efficiently using standardized CSV format
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={downloadTemplate}
                className="h-10 px-4 rounded-xl border border-[#E5E8EF] bg-white hover:bg-[#F6F8FC] text-[#111B3C] text-xs font-bold transition-all shadow-2xs flex items-center gap-2 cursor-pointer"
              >
                <FaDownload className="text-xs text-[#FF6B35]" /> Download CSV Template
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-8">
            {/* Left Upload Form Card */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-2xs space-y-6">
              <div>
                <h2 className="text-base font-bold text-[#111B3C]">Upload CSV File</h2>
                <p className="text-xs text-[#737B8C] mt-0.5">
                  Select or drag your prepared CSV inventory file
                </p>
              </div>

              {/* Instructions Callout */}
              <div className="bg-[#F6F8FC] border border-[#E5E8EF] p-4 rounded-xl">
                <h3 className="text-xs font-bold mb-2 text-[#111B3C]">
                  Upload Requirements
                </h3>
                <ul className="list-disc list-inside space-y-1 text-xs text-[#737B8C]">
                  <li>Ensure required columns: title, price, manufacturer, description, slug, categoryId</li>
                  <li>UTF-8 encoded CSV file up to 5MB maximum</li>
                  <li>Images can be hosted URLs or relative paths</li>
                </ul>
              </div>

              {/* File Upload Drop Area */}
              <div>
                <div
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                    dragActive
                      ? "border-[#FF6B35] bg-[#FF6B35]/5"
                      : "border-[#E5E8EF] bg-[#F6F8FC] hover:border-[#FF6B35] hover:bg-white"
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="w-12 h-12 rounded-xl bg-white border border-[#E5E8EF] text-[#FF6B35] flex items-center justify-center mx-auto mb-3 shadow-2xs">
                    <FaFileUpload className="text-xl" />
                  </div>
                  <p className="text-xs mb-3">
                    {file ? (
                      <span className="font-bold text-[#111B3C]">
                        Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
                      </span>
                    ) : (
                      <span className="text-[#737B8C]">
                        Drag and drop your CSV file here, or click to browse
                      </span>
                    )}
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                  />
                  <span className="inline-flex items-center h-9 px-4 rounded-xl bg-[#FF6B35] text-white text-xs font-bold hover:bg-[#E85A26] transition-all shadow-2xs">
                    Browse File
                  </span>
                </div>
              </div>

              {/* Upload Button */}
              {file && (
                <div>
                  <button
                    type="button"
                    onClick={handleUpload}
                    disabled={uploading}
                    className="w-full h-11 px-6 rounded-xl bg-[#FF6B35] hover:bg-[#e85a26] text-white font-bold text-xs transition-all shadow-md shadow-[#FF6B35]/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {uploading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Uploading Products...
                      </>
                    ) : (
                      "Upload and Process Products"
                    )}
                  </button>
                </div>
              )}

              {/* Upload Result Alert */}
              {uploadResult && (
                <div
                  className={`p-4 rounded-xl border ${
                    uploadResult.success
                      ? "bg-green-50/50 border-green-200 text-green-900"
                      : "bg-red-50/50 border-red-200 text-red-900"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {uploadResult.success ? (
                      <FaCheckCircle className="text-xl text-green-600 shrink-0 mt-0.5" />
                    ) : (
                      <FaTimesCircle className="text-xl text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold">
                        {uploadResult.success ? "Upload Successful" : "Upload Failed"}
                      </h4>
                      <p className="text-xs mt-0.5 opacity-90">{uploadResult.message}</p>

                      {uploadResult.details && (
                        <div className="mt-3 pt-3 border-t border-black/10">
                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="p-2 bg-white/70 rounded-lg">
                              <p className="text-base font-bold text-[#111B3C]">{uploadResult.details.processed}</p>
                              <p className="text-[10px] text-[#737B8C] uppercase tracking-wider font-semibold">Processed</p>
                            </div>
                            <div className="p-2 bg-white/70 rounded-lg text-green-700">
                              <p className="text-base font-bold">{uploadResult.details.successful}</p>
                              <p className="text-[10px] uppercase tracking-wider font-semibold">Success</p>
                            </div>
                            <div className="p-2 bg-white/70 rounded-lg text-red-700">
                              <p className="text-base font-bold">{uploadResult.details.failed}</p>
                              <p className="text-[10px] uppercase tracking-wider font-semibold">Failed</p>
                            </div>
                          </div>

                          {uploadResult.details.errors && uploadResult.details.errors.length > 0 && (
                            <div className="mt-3">
                              <p className="text-xs font-bold mb-1">Errors ({uploadResult.details.errors.length}):</p>
                              <ul className="list-disc list-inside space-y-1 text-xs text-red-700 max-h-32 overflow-y-auto bg-white/60 p-2 rounded-lg">
                                {uploadResult.details.errors.slice(0, 5).map((error, index) => (
                                  <li key={index}>{error}</li>
                                ))}
                                {uploadResult.details.errors.length > 5 && (
                                  <li className="font-semibold">... and {uploadResult.details.errors.length - 5} more</li>
                                )}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Guide Card */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-2xs space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#111B3C]">CSV Format Specifications</h2>
                <p className="text-xs text-[#737B8C] mt-0.5">Required header mapping and data types</p>
              </div>

              <div className="overflow-x-auto border border-[#E5E8EF] rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F6F8FC] border-b border-[#E5E8EF] text-[#737B8C] font-bold">
                    <tr>
                      <th className="px-3 py-2.5">Column</th>
                      <th className="px-3 py-2.5">Req</th>
                      <th className="px-3 py-2.5">Type</th>
                      <th className="px-3 py-2.5">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E8EF] text-[#111B3C]">
                    <tr>
                      <td className="px-3 py-2 font-mono text-[11px] font-bold">title</td>
                      <td className="px-3 py-2 text-green-700 font-bold">Yes</td>
                      <td className="px-3 py-2 text-[#737B8C]">String</td>
                      <td className="px-3 py-2 text-[#737B8C]">Product name</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-mono text-[11px] font-bold">price</td>
                      <td className="px-3 py-2 text-green-700 font-bold">Yes</td>
                      <td className="px-3 py-2 text-[#737B8C]">Number</td>
                      <td className="px-3 py-2 text-[#737B8C]">e.g. 99.99</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-mono text-[11px] font-bold">manufacturer</td>
                      <td className="px-3 py-2 text-green-700 font-bold">Yes</td>
                      <td className="px-3 py-2 text-[#737B8C]">String</td>
                      <td className="px-3 py-2 text-[#737B8C]">Brand name</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-mono text-[11px] font-bold">inStock</td>
                      <td className="px-3 py-2 text-[#737B8C]">No</td>
                      <td className="px-3 py-2 text-[#737B8C]">Number</td>
                      <td className="px-3 py-2 text-[#737B8C]">Default 0</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-mono text-[11px] font-bold">mainImage</td>
                      <td className="px-3 py-2 text-[#737B8C]">No</td>
                      <td className="px-3 py-2 text-[#737B8C]">URL</td>
                      <td className="px-3 py-2 text-[#737B8C]">Image link</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-mono text-[11px] font-bold">description</td>
                      <td className="px-3 py-2 text-green-700 font-bold">Yes</td>
                      <td className="px-3 py-2 text-[#737B8C]">String</td>
                      <td className="px-3 py-2 text-[#737B8C]">Full details</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-mono text-[11px] font-bold">slug</td>
                      <td className="px-3 py-2 text-green-700 font-bold">Yes</td>
                      <td className="px-3 py-2 text-[#737B8C]">String</td>
                      <td className="px-3 py-2 text-[#737B8C]">URL slug</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-mono text-[11px] font-bold">categoryId</td>
                      <td className="px-3 py-2 text-green-700 font-bold">Yes</td>
                      <td className="px-3 py-2 text-[#737B8C]">UUID</td>
                      <td className="px-3 py-2 text-[#737B8C]">Category ID</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Upload History */}
          <div className="mt-8">
            <BulkUploadHistory />
          </div>
        </div>
      </div>
  );
};

export default BulkUploadPage;
