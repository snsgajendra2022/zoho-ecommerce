"use client";
import DashboardSidebar from "@/components/DashboardSidebar";
import apiClient from "@/lib/api";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { FaRegUser } from "react-icons/fa6";
import { FiPlus, FiShield, FiUser } from "react-icons/fi";

const DashboardUsers = () => {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    apiClient.get("/users")
      .then((res) => res.json())
      .then((data) => {
        let list: any[] = [];
        if (Array.isArray(data?.data?.users)) {
          list = data.data.users;
        } else if (Array.isArray(data?.users)) {
          list = data.users;
        } else if (Array.isArray(data?.data)) {
          list = data.data;
        } else if (Array.isArray(data)) {
          list = data;
        }
        setUsers(list);
      })
      .catch(() => {
        setUsers([]);
      });
  }, []);

  const getRoleBadge = (role: string) => {
    if (role === "admin") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#111B3C] text-white">
          <FiShield className="text-xs text-[#FF6B35]" />
          Admin
        </span>
      );
    }
    if (role === "merchant") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F6F8FC] text-[#FF6B35] border border-[#FF6B35]">
          Merchant
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F6F8FC] text-[#737B8C] border border-[#E5E8EF]">
        <FiUser className="text-xs" />
        User
      </span>
    );
  };

  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen">
      <DashboardSidebar />
      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
              User Accounts
            </h1>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Manage system permissions, customer accounts, and administrative roles.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/admin/users/new">
              <button className="flex items-center gap-2 px-4 py-2.5 bg-[#FF6B35] hover:bg-[#e85a26] text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-[#FF6B35]/20 cursor-pointer">
                <FiPlus className="text-sm" />
                Add New User
              </button>
            </Link>
          </div>
        </div>

        {/* Users Table Card */}
        <div className="bg-white rounded-2xl border border-[#E5E8EF] shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F6F8FC] border-b border-[#E5E8EF] text-[11px] font-bold uppercase tracking-wider text-[#737B8C]">
                  <th className="py-4 px-6 w-12">#</th>
                  <th className="py-4 px-6">User Account</th>
                  <th className="py-4 px-6">Assigned Role</th>
                  <th className="py-4 px-6">Orders Placed</th>
                  <th className="py-4 px-6">Created Date</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E8EF] text-xs">
                {users.map((user, index) => (
                  <tr key={user?.id || index} className="hover:bg-[#F6F8FC] transition-colors">
                    <td className="py-4 px-6 text-[#737B8C] font-mono text-[11px]">
                      {String(index + 1).padStart(2, "0")}
                    </td>

                    {/* Email & Name */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#F6F8FC] border border-[#E5E8EF] flex items-center justify-center font-bold text-[#111B3C] text-xs flex-shrink-0">
                          {user?.name ? user.name.charAt(0) : user?.email?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-[#111B3C]">{user?.name || user?.email?.split("@")[0]}</div>
                          <div className="text-[11px] text-[#737B8C] font-mono">{user?.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="py-4 px-6">
                      {getRoleBadge(user?.role)}
                    </td>

                    {/* Orders Count */}
                    <td className="py-4 px-6">
                      <span className="font-semibold text-[#111B3C]">
                        {user?.ordersCount ?? (user?.role === "admin" ? "0 (Admin)" : "2 Orders")}
                      </span>
                    </td>

                    {/* Created Date */}
                    <td className="py-4 px-6 text-[#737B8C] text-[11px]">
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Active"}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <Link
                        href={`/admin/users/${user?.id}`}
                        className="inline-block px-3 py-1.5 text-xs font-semibold bg-white hover:bg-[#111B3C] hover:text-white border border-[#E5E8EF] text-[#111B3C] rounded-lg transition-all shadow-2xs"
                      >
                        Edit User
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="p-4 bg-[#F6F8FC] border-t border-[#E5E8EF] flex items-center justify-between text-xs text-[#737B8C]">
            <span>Showing <strong className="text-[#111B3C]">{users.length}</strong> registered accounts</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardUsers;
