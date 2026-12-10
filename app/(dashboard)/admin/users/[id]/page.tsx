"use client";

import { DashboardSidebar } from "@/components";
import React, { useEffect, useState, use } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { isValidEmailAddressFormat } from "@/lib/utils";
import apiClient from "@/lib/api";
import Link from "next/link";
import { FiArrowLeft, FiUser, FiInfo, FiSave, FiTrash2, FiEye, FiEyeOff } from "react-icons/fi";

interface DashboardUserDetailsProps {
  params: Promise<{ id: string }>;
}

const DashboardSingleUserPage = ({ params }: DashboardUserDetailsProps) => {
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [userInput, setUserInput] = useState<{
    email: string;
    newPassword: string;
    role: string;
  }>({
    email: "",
    newPassword: "",
    role: "user",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const deleteUser = async () => {
    if (!confirm("Are you sure you want to permanently delete this user account?")) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await apiClient.delete(`/users/${id}`);
      if (response.status === 204 || response.ok) {
        toast.success("User deleted successfully");
        router.push("/admin/users");
      } else {
        throw new Error("There was an error while deleting user");
      }
    } catch (error) {
      toast.error("There was an error while deleting user");
    } finally {
      setIsDeleting(false);
    }
  };

  const updateUser = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!userInput.email.trim()) {
      toast.error("Please enter an email address");
      return;
    }

    if (!isValidEmailAddressFormat(userInput.email.trim())) {
      toast.error("Invalid email address format");
      return;
    }

    if (userInput.newPassword && userInput.newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setIsUpdating(true);
    try {
      const payload: any = {
        email: userInput.email.trim(),
        role: userInput.role,
      };

      if (userInput.newPassword.trim()) {
        payload.password = userInput.newPassword.trim();
      }

      const response = await apiClient.put(`/users/${id}`, payload);

      if (response.status === 200 || response.ok) {
        toast.success("User successfully updated! 🎉");
        setUserInput((prev) => ({ ...prev, newPassword: "" }));
      } else {
        const errorData = await response.json().catch(() => ({}));
        toast.error(errorData.error || errorData.message || "Error while updating user");
      }
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error("Network error while updating user");
    } finally {
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    apiClient
      .get(`/users/${id}`)
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("User not found");
      })
      .then((data) => {
        const u = data?.data || data;
        if (u) {
          setUserInput({
            email: u.email || "",
            newPassword: "",
            role: u.role || "user",
          });
        }
      })
      .catch(() => {
        toast.error("Failed to load user details");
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
            <p className="text-xs font-semibold text-[#737B8C]">Loading user details...</p>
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
                href="/admin/users"
                className="hover:text-[#111B3C] flex items-center gap-1 transition-colors"
              >
                <FiArrowLeft className="text-xs" />
                <span>Users</span>
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#111B3C]">Edit User</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#111B3C] text-white flex items-center justify-center text-xs">
                <FiUser />
              </span>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
                User Account Details
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Account ID: <span className="font-mono text-[#111B3C]">{id}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={deleteUser}
              disabled={isDeleting}
              className="px-4 py-2.5 h-10 text-xs font-bold rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 transition-all shadow-2xs flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <FiTrash2 className="text-sm" />
              <span>{isDeleting ? "Deleting..." : "Delete User"}</span>
            </button>
            <button
              type="button"
              onClick={() => updateUser()}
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
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-2xs">
          <form onSubmit={updateUser} className="space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F5F5F5]">
              <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                <FiInfo className="text-sm" />
              </span>
              <h2 className="text-sm font-bold text-[#111B3C]">Account Credentials & Permissions</h2>
            </div>

            {/* 2-Column Responsive Grid on Desktop */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  value={userInput.email}
                  onChange={(e) =>
                    setUserInput({ ...userInput, email: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  User Role
                </label>
                <select
                  className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  value={userInput.role}
                  onChange={(e) =>
                    setUserInput({ ...userInput, role: e.target.value })
                  }
                >
                  <option value="user">Customer (Standard User)</option>
                  <option value="admin">Administrator (Full Privileges)</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  New Password <span className="text-[#A3A3A3] font-normal">(Leave blank to keep existing password)</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password (optional)"
                    className="w-full pl-3.5 pr-10 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    onChange={(e) =>
                      setUserInput({ ...userInput, newPassword: e.target.value })
                    }
                    value={userInput.newPassword}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737B8C] hover:text-[#111B3C] transition-colors"
                  >
                    {showPassword ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-end gap-3 pt-5 border-t border-[#E5E8EF]">
              <Link
                href="/admin/users"
                className="px-5 py-2.5 h-10 inline-flex items-center justify-center bg-white hover:bg-[#F5F5F5] text-[#111B3C] text-xs font-semibold rounded-xl border border-[#D4D4D4] transition-all shadow-2xs"
              >
                Back to Users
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
      </div>
    </div>
  );
};

export default DashboardSingleUserPage;
