"use client";

import React from "react";
import { FiInbox } from "react-icons/fi";

export interface ColumnDef<T = any> {
  header: React.ReactNode;
  accessorKey?: keyof T | string;
  render?: (row: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  align?: "left" | "center" | "right";
  width?: string;
}

export interface DynamicDataTableProps<T = any> {
  columns: ColumnDef<T>[];
  data: T[];
  loading?: boolean;
  loadingMessage?: string;
  skeletonRows?: number;
  keyExtractor?: (row: T, index: number) => string | number;
  emptyState?: React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  emptyIcon?: React.ReactNode;
  footer?: React.ReactNode;
  footerLeft?: React.ReactNode;
  footerRight?: React.ReactNode;
  showIndex?: boolean;
  indexHeader?: string;
  className?: string;
  tableClassName?: string;
}

export function DynamicDataTable<T = any>({
  columns,
  data = [],
  loading = false,
  loadingMessage = "Loading data...",
  skeletonRows = 10,
  keyExtractor,
  emptyState,
  emptyTitle = "No records found",
  emptyDescription = "There are no items to display at this moment.",
  emptyAction,
  emptyIcon,
  footer,
  footerLeft,
  footerRight,
  showIndex = false,
  indexHeader = "#",
  className = "",
  tableClassName = "",
}: DynamicDataTableProps<T>) {
  const totalCols = (showIndex ? 1 : 0) + columns.length;

  return (
    <div
      className={`bg-white rounded-2xl border border-[#E5E8EF] shadow-xs overflow-hidden ${className}`}
    >
      <div className="overflow-x-auto">
        <table className={`w-full text-left border-collapse ${tableClassName}`}>
          <thead>
            <tr className="bg-[#F6F8FC] border-b border-[#E5E8EF] text-[11px] font-bold uppercase tracking-wider text-[#737B8C]">
              {showIndex && (
                <th className="py-4 px-6 w-12 text-left font-mono">
                  {indexHeader}
                </th>
              )}
              {columns.map((col, idx) => {
                const alignClass =
                  col.align === "right"
                    ? "text-right"
                    : col.align === "center"
                    ? "text-center"
                    : "text-left";
                return (
                  <th
                    key={idx}
                    style={col.width ? { width: col.width } : undefined}
                    className={`py-4 px-6 ${alignClass} ${col.headerClassName || ""}`}
                  >
                    {col.header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E8EF] text-xs">
            {loading ? (
              Array.from({ length: skeletonRows }).map((_, rIdx) => (
                <tr
                  key={`skeleton-row-${rIdx}`}
                  className="animate-pulse hover:bg-transparent"
                >
                  {showIndex && (
                    <td className="py-4 px-6 w-12">
                      <div className="h-3.5 w-5 bg-[#E5E8EF] rounded" />
                    </td>
                  )}
                  {columns.map((col, colIdx) => {
                    const alignClass =
                      col.align === "right"
                        ? "text-right"
                        : col.align === "center"
                        ? "text-center"
                        : "text-left";

                    const isHashCol =
                      col.width === "56px" ||
                      col.header === "#" ||
                      (typeof col.header === "string" && col.header.trim() === "#");
                    const isLastActionCol =
                      colIdx === columns.length - 1 &&
                      (col.align === "right" ||
                        (typeof col.header === "string" &&
                          col.header.toLowerCase().includes("action")));
                    const isNameOrInfoCol =
                      colIdx === (isHashCol ? 1 : 0) ||
                      (typeof col.header === "string" &&
                        (col.header.toLowerCase().includes("info") ||
                          col.header.toLowerCase().includes("name") ||
                          col.header.toLowerCase().includes("product") ||
                          col.header.toLowerCase().includes("category")));

                    return (
                      <td
                        key={`skeleton-cell-${rIdx}-${colIdx}`}
                        style={col.width ? { width: col.width } : undefined}
                        className={`py-4 px-6 ${alignClass} ${col.className || ""}`}
                      >
                        {isHashCol ? (
                          <div className="h-3 w-5 bg-[#E5E8EF] rounded" />
                        ) : isLastActionCol ? (
                          <div className="flex items-center justify-end">
                            <div className="h-7 w-20 bg-[#E5E8EF] rounded-lg" />
                          </div>
                        ) : isNameOrInfoCol ? (
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#EBEBEB] shrink-0" />
                            <div className="space-y-1.5 flex-1 max-w-[200px]">
                              <div
                                className="h-3.5 bg-[#E5E8EF] rounded"
                                style={{
                                  width: `${60 + ((rIdx * 19 + colIdx * 7) % 35)}%`,
                                }}
                              />
                              <div
                                className="h-2.5 bg-[#F0F0F0] rounded"
                                style={{
                                  width: `${40 + ((rIdx * 13 + colIdx * 11) % 30)}%`,
                                }}
                              />
                            </div>
                          </div>
                        ) : col.align === "right" ? (
                          <div className="flex items-center justify-end">
                            <div
                              className="h-3.5 bg-[#E5E8EF] rounded"
                              style={{
                                width: `${45 + ((rIdx * 17) % 30)}px`,
                              }}
                            />
                          </div>
                        ) : col.align === "center" ? (
                          <div className="flex items-center justify-center">
                            <div
                              className="h-3.5 bg-[#E5E8EF] rounded"
                              style={{
                                width: `${50 + ((rIdx * 15) % 25)}px`,
                              }}
                            />
                          </div>
                        ) : (
                          <div className="space-y-1.5 max-w-[140px]">
                            <div
                              className="h-3.5 bg-[#E5E8EF] rounded"
                              style={{
                                width: `${65 + ((rIdx * 23 + colIdx * 13) % 30)}%`,
                              }}
                            />
                            {rIdx % 2 === 0 && (
                              <div
                                className="h-2.5 bg-[#F0F0F0] rounded"
                                style={{
                                  width: `${35 + ((rIdx * 11) % 25)}%`,
                                }}
                              />
                            )}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : !data || data.length === 0 ? (
              <tr>
                <td colSpan={totalCols} className="py-12 text-center">
                  {emptyState ? (
                    emptyState
                  ) : (
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-12 h-12 rounded-2xl bg-[#F6F8FC] border border-[#E5E8EF] flex items-center justify-center text-xl text-[#737B8C] mb-3">
                        {emptyIcon || <FiInbox className="text-lg" />}
                      </div>
                      <p className="text-xs font-bold text-[#111B3C]">
                        {emptyTitle}
                      </p>
                      <p className="text-[11px] text-[#737B8C] mt-1 mb-4">
                        {emptyDescription}
                      </p>
                      {emptyAction && <div>{emptyAction}</div>}
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => {
                const rowKey = keyExtractor
                  ? keyExtractor(row, rowIndex)
                  : (row as any)?.id || (row as any)?._id || (row as any)?.productId || rowIndex;

                return (
                  <tr
                    key={rowKey}
                    className="hover:bg-[#F6F8FC] transition-colors"
                  >
                    {showIndex && (
                      <td className="py-4 px-6 text-[#737B8C] font-mono text-[11px]">
                        {String(rowIndex + 1).padStart(2, "0")}
                      </td>
                    )}
                    {columns.map((col, colIdx) => {
                      const alignClass =
                        col.align === "right"
                          ? "text-right"
                          : col.align === "center"
                          ? "text-center"
                          : "text-left";

                      let cellContent: React.ReactNode = null;
                      if (col.render) {
                        cellContent = col.render(row, rowIndex);
                      } else if (col.accessorKey) {
                        const val = (row as any)?.[col.accessorKey];
                        cellContent = val !== undefined && val !== null ? String(val) : "—";
                      }

                      return (
                        <td
                          key={colIdx}
                          className={`py-4 px-6 ${alignClass} ${col.className || ""}`}
                        >
                          {cellContent}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer / Pagination Section */}
      {footer ? (
        footer
      ) : footerLeft || footerRight ? (
        <div className="p-4 bg-[#F6F8FC] border-t border-[#E5E8EF] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#737B8C]">
          <div>{footerLeft}</div>
          <div>{footerRight}</div>
        </div>
      ) : null}
    </div>
  );
}

export default DynamicDataTable;
