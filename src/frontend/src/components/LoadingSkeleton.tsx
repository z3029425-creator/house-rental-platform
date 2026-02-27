import React from "react";

export function PropertyCardSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden bg-white shadow-card border border-border">
      <div className="h-52 animate-shimmer bg-muted" />
      <div className="p-5 space-y-3">
        <div className="flex gap-2">
          <div className="h-5 w-20 rounded-full animate-shimmer bg-muted" />
          <div className="h-5 w-16 rounded-full animate-shimmer bg-muted" />
        </div>
        <div className="h-7 w-3/4 rounded animate-shimmer bg-muted" />
        <div className="h-5 w-1/2 rounded animate-shimmer bg-muted" />
        <div className="h-5 w-full rounded animate-shimmer bg-muted" />
        <div className="flex gap-2 pt-2">
          <div className="h-9 flex-1 rounded-lg animate-shimmer bg-muted" />
          <div className="h-9 flex-1 rounded-lg animate-shimmer bg-muted" />
        </div>
      </div>
    </div>
  );
}

export function PropertyGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }, (_, i) => `skeleton-${i}`).map((key) => (
        <PropertyCardSkeleton key={key} />
      ))}
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-card border border-border">
      <div className="h-5 w-24 rounded animate-shimmer bg-muted mb-3" />
      <div className="h-10 w-32 rounded animate-shimmer bg-muted mb-2" />
      <div className="h-4 w-20 rounded animate-shimmer bg-muted" />
    </div>
  );
}

export function TableRowSkeleton({ cols = 5 }: { cols?: number }) {
  return (
    <tr>
      {Array.from({ length: cols }, (_, i) => `col-${i}`).map((key) => (
        <td key={key} className="px-4 py-3">
          <div className="h-4 rounded animate-shimmer bg-muted" />
        </td>
      ))}
    </tr>
  );
}

export function PropertyDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-72 rounded-xl animate-shimmer bg-muted" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="h-8 w-3/4 rounded animate-shimmer bg-muted" />
          <div className="h-6 w-1/2 rounded animate-shimmer bg-muted" />
          <div className="h-24 rounded animate-shimmer bg-muted" />
        </div>
        <div className="h-64 rounded-xl animate-shimmer bg-muted" />
      </div>
    </div>
  );
}
