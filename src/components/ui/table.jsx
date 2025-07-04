"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

function Table({
  className,
  hover = true,
  striped = false,
  loading = false,
  ...props
}) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto rounded-lg border border-gray-800 bg-[#1a1a1a]"
    >
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
        </div>
      )}
      <table
        data-slot="table"
        data-hover={hover}
        data-striped={striped}
        className={cn("w-full caption-bottom text-sm text-gray-300", className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, sticky = false, ...props }) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "[&_tr]:border-b border-gray-800 bg-[#0f0f0f]",
        sticky && "sticky top-0 z-10",
        className
      )}
      {...props}
    />
  );
}

function TableBody({ className, ...props }) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "bg-muted/50 border-t font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-gray-800 transition-colors",
        "data-[state=selected]:bg-gray-800",
        "data-[hover=true]:hover:bg-gray-800/50",
        "data-[striped=true]:even:bg-gray-800/20",
        className
      )}
      {...props}
    />
  );
}

function TableHead({
  className,
  sortable = false,
  sorted = null, // 'asc' | 'desc' | null
  ...props
}) {
  return (
    <th
      data-slot="table-head"
      data-sortable={sortable}
      data-sorted={sorted}
      className={cn(
        "h-10 px-4 text-left align-middle font-medium text-gray-400",
        "whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        sortable && "cursor-pointer select-none hover:text-white",
        sortable && "after:ml-2 after:inline-block after:opacity-50",
        sorted === "asc" && "after:content-['↑'] after:opacity-100",
        sorted === "desc" && "after:content-['↓'] after:opacity-100",
        className
      )}
      {...props}
    />
  );
}

function TableCell({ className, truncate = false, ...props }) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "p-4 align-middle text-gray-300",
        truncate ? "max-w-[200px] truncate" : "whitespace-nowrap",
        "[&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className
      )}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("text-muted-foreground mt-4 text-sm", className)}
      {...props}
    />
  );
}

function TableEmpty({ className, message = "No data available", ...props }) {
  return (
    <tr className={cn("", className)} {...props}>
      <td colSpan="100%" className="h-32 text-center text-gray-500">
        <div className="flex flex-col items-center justify-center gap-2">
          <svg
            className="h-8 w-8 opacity-50"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 21a9 9 0 110-18 9 9 0 010 18z"
            />
          </svg>
          <span>{message}</span>
        </div>
      </td>
    </tr>
  );
}

function TablePagination({
  className,
  currentPage = 1,
  pageSize = 10,
  total = 0,
  onPageChange,
  ...props
}) {
  const totalPages = Math.ceil(total / pageSize);
  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  return (
    <div
      className={cn(
        "flex items-center justify-between px-4 py-3 bg-[#1a1a1a] border-t border-gray-800",
        className
      )}
      {...props}
    >
      <div className="flex-1 text-sm text-gray-400">
        Showing {Math.min((currentPage - 1) * pageSize + 1, total)} to{" "}
        {Math.min(currentPage * pageSize, total)} of {total} results
      </div>
      <div className="flex items-center space-x-2">
        <button
          onClick={() => canGoPrevious && onPageChange(currentPage - 1)}
          disabled={!canGoPrevious}
          className="px-3 py-1 text-sm rounded-md bg-gray-800 text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700"
        >
          Previous
        </button>
        <span className="text-sm text-gray-400">
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => canGoNext && onPageChange(currentPage + 1)}
          disabled={!canGoNext}
          className="px-3 py-1 text-sm rounded-md bg-gray-800 text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  TableEmpty,
  TablePagination,
};
