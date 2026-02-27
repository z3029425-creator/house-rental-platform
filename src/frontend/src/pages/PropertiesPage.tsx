import React, { useState, useMemo, useCallback } from "react";
import { SlidersHorizontal, Search, ChevronLeft, ChevronRight, X, LayoutGrid } from "lucide-react";
import { PropertyCard } from "../components/PropertyCard";
import { PropertyGridSkeleton } from "../components/LoadingSkeleton";
import { useAllProperties } from "../hooks/useQueries";
import { Property, PropertyType, PropertyStatus } from "../backend.d";

interface PropertiesPageProps {
  onViewDetails: (id: bigint) => void;
  onBook: (id: bigint) => void;
  initialFilters?: Record<string, string>;
}

type SortOption = "newest" | "price-asc" | "price-desc";

interface Filters {
  location: string;
  type: string;
  minPrice: string;
  maxPrice: string;
  bedrooms: string;
  status: string;
}

const ITEMS_PER_PAGE = 9;

function applyBudgetFilter(budget: string): { min: number; max: number } {
  switch (budget) {
    case "under500":
      return { min: 0, max: 500 };
    case "500-1000":
      return { min: 500, max: 1000 };
    case "1000-2000":
      return { min: 1000, max: 2000 };
    case "2000-5000":
      return { min: 2000, max: 5000 };
    case "5000plus":
      return { min: 5000, max: Infinity };
    default:
      return { min: 0, max: Infinity };
  }
}

export function PropertiesPage({ onViewDetails, onBook, initialFilters = {} }: PropertiesPageProps) {
  const { data: allProperties = [], isLoading } = useAllProperties();

  const getInitialFilters = (): Filters => {
    const budgetRange = initialFilters.budget ? applyBudgetFilter(initialFilters.budget) : null;
    return {
      location: initialFilters.location || "",
      type: initialFilters.type || "all",
      minPrice: budgetRange ? String(budgetRange.min) : "",
      maxPrice: budgetRange && budgetRange.max !== Infinity ? String(budgetRange.max) : "",
      bedrooms: "",
      status: "all",
    };
  };

  const [filters, setFilters] = useState<Filters>(getInitialFilters);
  const [draftFilters, setDraftFilters] = useState<Filters>(getInitialFilters);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const filteredAndSorted = useMemo(() => {
    let result = [...allProperties];

    if (filters.location) {
      const loc = filters.location.toLowerCase();
      result = result.filter(
        (p) =>
          p.location.toLowerCase().includes(loc) ||
          p.city.toLowerCase().includes(loc) ||
          p.title.toLowerCase().includes(loc),
      );
    }

    if (filters.type && filters.type !== "all") {
      result = result.filter((p) => p.propertyType === filters.type);
    }

    if (filters.status && filters.status !== "all") {
      result = result.filter((p) => p.status === filters.status);
    }

    if (filters.minPrice) {
      const min = parseFloat(filters.minPrice);
      result = result.filter((p) => p.price >= min);
    }

    if (filters.maxPrice) {
      const max = parseFloat(filters.maxPrice);
      result = result.filter((p) => p.price <= max);
    }

    if (filters.bedrooms && filters.bedrooms !== "any") {
      const beds = parseInt(filters.bedrooms);
      if (filters.bedrooms === "4+") {
        result = result.filter((p) => Number(p.bedrooms) >= 4);
      } else {
        result = result.filter((p) => Number(p.bedrooms) === beds);
      }
    }

    switch (sortBy) {
      case "newest":
        result.sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
        break;
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
    }

    return result;
  }, [allProperties, filters, sortBy]);

  const totalPages = Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE);
  const paginatedProperties = filteredAndSorted.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  function applyFilters() {
    setFilters({ ...draftFilters });
    setCurrentPage(1);
    setShowFilters(false);
  }

  function clearFilters() {
    const empty: Filters = {
      location: "",
      type: "all",
      minPrice: "",
      maxPrice: "",
      bedrooms: "",
      status: "all",
    };
    setFilters(empty);
    setDraftFilters(empty);
    setCurrentPage(1);
  }

  const handleViewDetails = useCallback((id: bigint) => onViewDetails(id), [onViewDetails]);
  const handleBook = useCallback((id: bigint) => onBook(id), [onBook]);

  const hasActiveFilters =
    filters.location ||
    (filters.type && filters.type !== "all") ||
    filters.minPrice ||
    filters.maxPrice ||
    (filters.bedrooms && filters.bedrooms !== "any") ||
    (filters.status && filters.status !== "all");

  return (
    <div className="min-h-screen bg-background">
      {/* Page header */}
      <div
        className="py-14"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.18 0.08 262) 0%, oklch(0.25 0.1 252) 100%)",
        }}
      >
        <div className="container mx-auto px-6 text-center text-white">
          <h1 className="text-4xl font-bold font-display mb-3">Browse Properties</h1>
          <p className="text-white/70 max-w-lg mx-auto">
            Explore our complete collection of homes, apartments, villas, and more.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Filter bar */}
        <div className="bg-white rounded-2xl border border-border shadow-card p-4 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
            {/* Quick location search */}
            <div className="flex-1 flex items-center gap-2 bg-muted rounded-xl px-4 py-2.5">
              <Search className="h-4 w-4 text-muted-foreground shrink-0" />
              <input
                type="text"
                placeholder="Search by location or title..."
                value={draftFilters.location}
                onChange={(e) => {
                  const val = e.target.value;
                  setDraftFilters((prev) => ({ ...prev, location: val }));
                }}
                onKeyDown={(e) => e.key === "Enter" && applyFilters()}
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
              />
            </div>

            <div className="flex gap-3 flex-wrap">
              {/* Type */}
              <select
                value={draftFilters.type}
                onChange={(e) =>
                  setDraftFilters((prev) => ({ ...prev, type: e.target.value }))
                }
                className="border border-border rounded-xl px-3 py-2.5 text-sm text-foreground bg-white outline-none cursor-pointer"
              >
                <option value="all">All Types</option>
                {Object.values(PropertyType).map((t) => (
                  <option key={t} value={t}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </option>
                ))}
              </select>

              {/* Status */}
              <select
                value={draftFilters.status}
                onChange={(e) =>
                  setDraftFilters((prev) => ({ ...prev, status: e.target.value }))
                }
                className="border border-border rounded-xl px-3 py-2.5 text-sm text-foreground bg-white outline-none cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value={PropertyStatus.for_rent}>For Rent</option>
                <option value={PropertyStatus.for_sale}>For Sale</option>
              </select>

              {/* Bedrooms */}
              <select
                value={draftFilters.bedrooms}
                onChange={(e) =>
                  setDraftFilters((prev) => ({ ...prev, bedrooms: e.target.value }))
                }
                className="border border-border rounded-xl px-3 py-2.5 text-sm text-foreground bg-white outline-none cursor-pointer"
              >
                <option value="any">Any Bedrooms</option>
                <option value="1">1 Bedroom</option>
                <option value="2">2 Bedrooms</option>
                <option value="3">3 Bedrooms</option>
                <option value="4+">4+ Bedrooms</option>
              </select>

              {/* Filters toggle */}
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 border border-border rounded-xl px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                <SlidersHorizontal className="h-4 w-4" />
                More Filters
              </button>

              {/* Apply */}
              <button
                type="button"
                onClick={applyFilters}
                className="bg-primary text-primary-foreground font-semibold px-5 py-2.5 rounded-xl text-sm hover:opacity-90 active:scale-95 transition-all shadow-blue"
              >
                Apply
              </button>
            </div>
          </div>

          {/* Extended filters */}
          {showFilters && (
            <div className="animate-slide-down mt-4 pt-4 border-t border-border grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label htmlFor="minPrice" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Min Price
                </label>
                <input
                  id="minPrice"
                  type="number"
                  placeholder="$0"
                  value={draftFilters.minPrice}
                  onChange={(e) =>
                    setDraftFilters((prev) => ({ ...prev, minPrice: e.target.value }))
                  }
                  className="w-full border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label htmlFor="maxPrice" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Max Price
                </label>
                <input
                  id="maxPrice"
                  type="number"
                  placeholder="No limit"
                  value={draftFilters.maxPrice}
                  onChange={(e) =>
                    setDraftFilters((prev) => ({ ...prev, maxPrice: e.target.value }))
                  }
                  className="w-full border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>
          )}
        </div>

        {/* Results header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <LayoutGrid className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {paginatedProperties.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">{filteredAndSorted.length}</span>{" "}
              properties
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="flex items-center gap-1 text-xs text-destructive hover:text-destructive/80 transition-colors ml-2"
              >
                <X className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setCurrentPage(1);
              }}
              className="border border-border rounded-lg px-3 py-2 text-sm text-foreground bg-white outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <PropertyGridSkeleton count={9} />
        ) : paginatedProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedProperties.map((property: Property) => (
              <PropertyCard
                key={property.id.toString()}
                property={property}
                onViewDetails={handleViewDetails}
                onBook={handleBook}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <div
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ background: "oklch(0.94 0.02 252)" }}
            >
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold font-display text-foreground mb-2">
              No properties found
            </h3>
            <p className="text-muted-foreground mb-6">
              Try adjusting your filters or search terms.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="text-primary hover:underline font-medium"
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 px-4 py-2 rounded-lg border border-border text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-muted transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                  currentPage === page
                    ? "bg-primary text-primary-foreground shadow-blue"
                    : "border border-border hover:bg-muted text-foreground"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 px-4 py-2 rounded-lg border border-border text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-muted transition-colors"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
