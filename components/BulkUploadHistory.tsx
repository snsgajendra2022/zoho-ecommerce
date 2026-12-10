// *********************
// Role of the component: Display bulk upload batch history
// Name of the component: BulkUploadHistory.tsx
// Developer: Custom
// Version: 1.0
// Component call: <BulkUploadHistory />
// Input parameters: no input parameters
// Output: list of bulk upload batches with details
// *********************

"use client";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaFileAlt,
  FaTrash,
  FaExclamationTriangle,
} from "react-icons/fa";

interface BatchHistory {
  id: string;
  fileName: string;
  totalRecords: number;
  successfulRecords: number;
  failedRecords: number;
  status: string;
  uploadedBy: string;
  uploadedAt: string;
  errors?: string[];
}

import config from "@/lib/config";

const BulkUploadHistory = () => {
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingBatchId, setDeletingBatchId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [batchToDelete, setBatchToDelete] = useState<{
    id: string;
    fileName: string;
  } | null>(null);
  const [deleteProducts, setDeleteProducts] = useState(false);

  useEffect(() => {
    fetchBatchHistory();
  }, []);

  const fetchBatchHistory = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/bulk-upload");

      if (response.status === 401 && typeof window !== "undefined") {
        localStorage.removeItem("access_token");
        localStorage.removeItem("userLoginId");
        sessionStorage.removeItem("access_token");
        window.location.href = "/login?expired=true";
        return;
      }

      if (response.ok) {
        const data = await response.json();
        let list: any[] = [];
        if (Array.isArray(data?.batches)) {
          list = data.batches;
        } else if (Array.isArray(data?.data?.batches)) {
          list = data.data.batches;
        } else if (Array.isArray(data?.data)) {
          list = data.data;
        } else if (Array.isArray(data)) {
          list = data;
        }
        setBatches(list);
      }
    } catch (err) {
      setBatches([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (batchId: string, fileName: string) => {
    setBatchToDelete({ id: batchId, fileName });
    setDeleteProducts(false);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!batchToDelete) return;

    setDeletingBatchId(batchToDelete.id);
    setShowDeleteModal(false);

    try {
      const response = await apiClient.delete(
        `/bulk-upload/${batchToDelete.id}?deleteProducts=${deleteProducts}`
      );

      // Check if response has content before parsing JSON
      let data = null;
      const contentType = response.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        const text = await response.text();
        if (text) {
          try {
            data = JSON.parse(text);
          } catch (e) {
            console.error("Failed to parse JSON:", text);
          }
        }
      }

      if (response.ok) {
        toast.success(
          deleteProducts
            ? "Batch and products deleted successfully!"
            : "Batch deleted successfully (products kept)"
        );
        // Refresh list
        await fetchBatchHistory();
      } else {
        toast.error(
          data?.error || `Failed to delete batch (${response.status})`
        );
      }
    } catch (err) {
      console.error("Error deleting batch:", err);
      toast.error("Network error occurred");
    } finally {
      setDeletingBatchId(null);
      setBatchToDelete(null);
      setDeleteProducts(false);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setBatchToDelete(null);
    setDeleteProducts(false);
  };

  const getStatusIcon = (status: string) => {
    const upperStatus = status.toUpperCase();
    switch (upperStatus) {
      case "COMPLETED":
        return <FaCheckCircle className="text-[#111B3C] text-xl" />;
      case "FAILED":
        return <FaTimesCircle className="text-[#737B8C] text-xl" />;
      case "PARTIAL":
        return <FaExclamationTriangle className="text-[#737B8C] text-xl" />;
      case "PENDING":
        return <FaClock className="text-[#111B3C] text-xl" />;
      default:
        return <FaFileAlt className="text-[#A3A3A3] text-xl" />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#111B3C]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        {error}
      </div>
    );
  }

  if (batches.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center text-gray-500">
        <FaFileAlt className="text-4xl mx-auto mb-2 text-gray-400" />
        <p>No upload history yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold mb-4">📜 Upload History</h2>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && batchToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-[#E5E8EF] animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
                <FaExclamationTriangle className="text-lg" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#111B3C]">Delete Batch Upload</h3>
                <p className="text-xs text-[#737B8C]">Permanent batch removal</p>
              </div>
            </div>

            <p className="text-sm text-[#525252] mb-4 leading-relaxed">
              Are you sure you want to delete <strong className="text-[#111B3C]">{batchToDelete.fileName}</strong>?
            </p>

            <div className="bg-[#F6F8FC] border border-[#E5E8EF] rounded-xl p-3.5 mb-5">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deleteProducts}
                  onChange={(e) => setDeleteProducts(e.target.checked)}
                  className="w-4 h-4 rounded text-[#111B3C] border-[#D4D4D4] focus:ring-[#FF6B35] mt-0.5 accent-[#111B3C]"
                />
                <div className="text-xs">
                  <span className="font-bold text-[#111B3C]">
                    Also delete all products created from this batch
                  </span>
                  <p className="text-[#737B8C] mt-1 leading-normal">
                    Warning: This will permanently delete all products that were
                    created from this CSV upload. Products that are in orders
                    cannot be deleted.
                  </p>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleDeleteCancel}
                className="h-10 px-4 rounded-xl border border-[#E5E8EF] bg-white hover:bg-[#F5F5F5] text-[#111B3C] text-xs font-bold transition-all shadow-2xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="h-10 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5"
              >
                {deleteProducts
                  ? "Delete Batch & Products"
                  : "Delete Batch Only"}
              </button>
            </div>
          </div>
        </div>
      )}

      {batches.map((batch) => (
        <div
          key={batch.id}
          className="bg-white border border-[#E5E8EF] rounded-2xl p-6 shadow-2xs hover:shadow-xs transition-shadow"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              {getStatusIcon(batch.status)}
              <div>
                <h3 className="font-semibold text-lg">{batch.fileName}</h3>
                <p className="text-sm text-gray-500">
                  Uploaded by {batch.uploadedBy} •{" "}
                  {formatDate(batch.uploadedAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  batch.status === "COMPLETED"
                    ? "bg-green-100 text-green-700"
                    : batch.status === "FAILED"
                    ? "bg-red-100 text-red-700"
                    : batch.status === "PARTIAL"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {batch.status}
              </span>
              <button
                onClick={() => handleDeleteClick(batch.id, batch.fileName)}
                disabled={deletingBatchId === batch.id}
                className="p-2 text-red-500 hover:bg-red-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="Delete batch"
              >
                {deletingBatchId === batch.id ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-500"></div>
                ) : (
                  <FaTrash />
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="bg-gray-50 rounded p-3 text-center">
              <p className="text-2xl font-bold text-gray-700">
                {batch.totalRecords}
              </p>
              <p className="text-xs text-gray-500">Total</p>
            </div>
            <div className="bg-[#F5F5F5] rounded-xl p-3 text-center border border-[#E5E8EF]">
              <p className="text-2xl font-bold text-[#111B3C]">
                {batch.successfulRecords}
              </p>
              <p className="text-xs text-[#737B8C]">Success</p>
            </div>
            <div className="bg-[#F6F8FC] rounded-xl p-3 text-center border border-[#E5E8EF]">
              <p className="text-2xl font-bold text-[#737B8C]">
                {batch.failedRecords}
              </p>
              <p className="text-xs text-[#737B8C]">Failed</p>
            </div>
            <div className="bg-[#F5F5F5] rounded-xl p-3 text-center border border-[#E5E8EF]">
              <p className="text-2xl font-bold text-[#111B3C]">
                {batch.totalRecords > 0
                  ? Math.round(
                      (batch.successfulRecords / batch.totalRecords) * 100
                    )
                  : 0}
                %
              </p>
              <p className="text-xs text-[#737B8C]">Success Rate</p>
            </div>
          </div>

          {batch.errors && batch.errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded p-3">
              <p className="font-semibold text-red-700 text-sm mb-2">
                Errors ({batch.errors.length}):
              </p>
              <ul className="list-disc list-inside space-y-1 text-xs text-red-600 max-h-24 overflow-y-auto">
                {batch.errors.slice(0, 5).map((error: any, index: number) => (
                  <li key={index}>{error}</li>
                ))}
                {batch.errors.length > 5 && (
                  <li className="text-red-500 font-semibold">
                    ... and {batch.errors.length - 5} more errors
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default BulkUploadHistory;
