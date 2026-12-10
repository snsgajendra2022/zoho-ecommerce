"use client";

import { DashboardSidebar } from "@/components";
import { isValidEmailAddressFormat } from "@/lib/utils";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { sanitizeFormData } from "@/lib/form-sanitize";
import apiClient from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiUser, FiInfo, FiUserPlus, FiLock, FiEye, FiEyeOff } from "react-icons/fi";

const DashboardCreateNewUser = () => {
  const router = useRouter();
  const [userInput, setUserInput] = useState<{
    email: string;
    username?: string;
    password: string;
    role: string;
  }>({
    email: "",
    username: "",
    password: "",
    role: "user",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addNewUser = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!userInput.email.trim() || !userInput.password.trim()) {
      toast.error("Please enter email and password");
      return;
    }

    if (!isValidEmailAddressFormat(userInput.email.trim())) {
      toast.error("Please enter a valid email address format");
      return;
    }

    if (userInput.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setIsSubmitting(true);

    try {
      const sanitizedUserInput = sanitizeFormData({
        email: userInput.email.trim(),
        username: userInput.username?.trim() || userInput.email.split("@")[0],
        password: userInput.password,
        role: userInput.role,
      });

      const response = await apiClient.post("/users", sanitizedUserInput);

      if (response.ok || response.status === 201) {
        toast.success("User created successfully! 🎉");
        setUserInput({
          email: "",
          username: "",
          password: "",
          role: "user",
        });
        setTimeout(() => {
          router.push("/admin/users");
        }, 500);
      } else {
        const errorData = await response.json().catch(() => ({}));
        toast.error(errorData.error || errorData.message || "Failed to create user");
      }
    } catch (error) {
      console.error("Error creating user:", error);
      toast.error("Network error while creating user");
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
                href="/admin/users"
                className="hover:text-[#111B3C] flex items-center gap-1 transition-colors"
              >
                <FiArrowLeft className="text-xs" />
                <span>Users</span>
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#111B3C]">New User</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#111B3C] text-white flex items-center justify-center text-xs">
                <FiUser />
              </span>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
                Create New User
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Add a customer or admin account.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 lg:p-8 shadow-2xs">
          <form onSubmit={addNewUser} className="space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F5F5F5]">
              <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                <FiInfo className="text-sm" />
              </span>
              <h2 className="text-sm font-bold text-[#111B3C]">Account Credentials</h2>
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
                  placeholder="user@example.com"
                  className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  value={userInput.email}
                  onChange={(e) =>
                    setUserInput({ ...userInput, email: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  User Role <span className="text-red-500">*</span>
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

              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  Account Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Min. 8 characters"
                    className="w-full pl-3.5 pr-10 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                    value={userInput.password}
                    onChange={(e) =>
                      setUserInput({ ...userInput, password: e.target.value })
                    }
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

              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  Username <span className="text-[#A3A3A3] font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. johndoe"
                  className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs font-mono text-xs"
                  value={userInput.username}
                  onChange={(e) =>
                    setUserInput({ ...userInput, username: e.target.value })
                  }
                />
              </div>
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-end gap-3 pt-5 border-t border-[#E5E8EF]">
              <Link
                href="/admin/users"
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
                    <span>Creating User...</span>
                  </>
                ) : (
                  <>
                    <FiUserPlus className="text-sm" />
                    <span>Create User</span>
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

export default DashboardCreateNewUser;
