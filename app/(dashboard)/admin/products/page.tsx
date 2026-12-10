"use client";
import React from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardProductTable from "@/components/DashboardProductTable";

const DashboardProducts = () => {
  return (
    <div className="bg-[#F6F8FC] flex justify-start w-full min-h-screen">
      <DashboardSidebar />
      <div className="flex-1 min-w-0">
        <DashboardProductTable />
      </div>
    </div>
  );
};

export default DashboardProducts;
