import React, { useState } from "react";
import {
  LayoutDashboard,
  Building2,
  CalendarCheck,
  Users,
  Plus,
  Edit3,
  Trash2,
  TrendingUp,
  DollarSign,
  CheckCircle,
  Clock,
  XCircle,
  Loader2,
  Menu,
  X,
} from "lucide-react";
import {
  useAllProperties,
  useAllBookings,
  useAllUsers,
  useDashboardStats,
  useCreateProperty,
  useUpdateProperty,
  useDeleteProperty,
  useUpdateBookingStatus,
} from "../hooks/useQueries";
import {
  TableRowSkeleton,
  StatCardSkeleton,
} from "../components/LoadingSkeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Property, PropertyType, PropertyStatus, BookingStatus } from "../backend.d";

type AdminTab = "dashboard" | "properties" | "bookings" | "users";

interface PropertyFormData {
  title: string;
  description: string;
  price: string;
  location: string;
  city: string;
  propertyType: PropertyType;
  status: PropertyStatus;
  bedrooms: string;
  bathrooms: string;
  area: string;
  yearBuilt: string;
  amenities: string;
  images: string;
  isFeatured: boolean;
}

const DEFAULT_FORM: PropertyFormData = {
  title: "",
  description: "",
  price: "",
  location: "",
  city: "",
  propertyType: PropertyType.apartment,
  status: PropertyStatus.for_rent,
  bedrooms: "1",
  bathrooms: "1",
  area: "",
  yearBuilt: String(new Date().getFullYear()),
  amenities: "",
  images: "",
  isFeatured: false,
};

function parseAmenities(str: string): string[] {
  return str
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseImages(str: string): string[] {
  return str
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

const COMMON_AMENITIES = [
  "WiFi",
  "Parking",
  "Pool",
  "Gym",
  "AC",
  "Laundry",
  "Security",
  "Heating",
  "Balcony",
  "Garden",
];

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [showPropertyModal, setShowPropertyModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [formData, setFormData] = useState<PropertyFormData>(DEFAULT_FORM);
  const [deleteConfirm, setDeleteConfirm] = useState<bigint | null>(null);

  const { data: properties = [], isLoading: propsLoading } = useAllProperties();
  const { data: bookings = [], isLoading: bookingsLoading } = useAllBookings();
  const { data: users = [], isLoading: usersLoading } = useAllUsers();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const createProperty = useCreateProperty();
  const updateProperty = useUpdateProperty();
  const deleteProperty = useDeleteProperty();
  const updateBookingStatus = useUpdateBookingStatus();

  function openAddModal() {
    setEditingProperty(null);
    setFormData(DEFAULT_FORM);
    setShowPropertyModal(true);
  }

  function openEditModal(property: Property) {
    setEditingProperty(property);
    setFormData({
      title: property.title,
      description: property.description,
      price: String(property.price),
      location: property.location,
      city: property.city,
      propertyType: property.propertyType,
      status: property.status,
      bedrooms: String(Number(property.bedrooms)),
      bathrooms: String(Number(property.bathrooms)),
      area: String(property.area),
      yearBuilt: String(Number(property.yearBuilt)),
      amenities: property.amenities.join(", "),
      images: property.images.join("\n"),
      isFeatured: property.isFeatured,
    });
    setShowPropertyModal(true);
  }

  async function handlePropertySubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title: formData.title,
      description: formData.description,
      price: parseFloat(formData.price),
      location: formData.location,
      city: formData.city,
      propertyType: formData.propertyType,
      status: formData.status,
      bedrooms: BigInt(parseInt(formData.bedrooms)),
      bathrooms: BigInt(parseInt(formData.bathrooms)),
      area: parseFloat(formData.area),
      yearBuilt: BigInt(parseInt(formData.yearBuilt)),
      amenities: parseAmenities(formData.amenities),
      images: parseImages(formData.images),
      isFeatured: formData.isFeatured,
    };
    try {
      if (editingProperty) {
        await updateProperty.mutateAsync({ id: editingProperty.id, ...payload });
      } else {
        await createProperty.mutateAsync(payload);
      }
      setShowPropertyModal(false);
    } catch {
      // error handled by parent toast
    }
  }

  async function handleDelete(id: bigint) {
    try {
      await deleteProperty.mutateAsync(id);
      setDeleteConfirm(null);
    } catch {
      // error handled by parent toast
    }
  }

  async function handleBookingStatus(id: bigint, status: BookingStatus) {
    try {
      await updateBookingStatus.mutateAsync({ id, status });
    } catch {
      // error handled by parent toast
    }
  }

  const isPending = createProperty.isPending || updateProperty.isPending;

  const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
    { id: "properties", label: "Properties", icon: <Building2 className="h-5 w-5" /> },
    { id: "bookings", label: "Bookings", icon: <CalendarCheck className="h-5 w-5" /> },
    { id: "users", label: "Users", icon: <Users className="h-5 w-5" /> },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile sidebar overlay */}
      {mobileSidebar && (
        <button
          type="button"
          className="fixed inset-0 bg-black/50 z-40 lg:hidden cursor-default"
          onClick={() => setMobileSidebar(false)}
          aria-label="Close sidebar"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar fixed lg:sticky top-0 h-screen w-64 shrink-0 z-50 transition-transform duration-300 ${
          mobileSidebar ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        style={{ maxHeight: "100vh" }}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center">
                  <Building2 className="h-4 w-4 text-secondary-foreground" />
                </div>
                <div>
                  <div className="text-white font-bold text-sm font-display">DreamHome</div>
                  <div className="text-sidebar-foreground/50 text-xs">Admin Panel</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileSidebar(false)}
                className="lg:hidden text-sidebar-foreground/60 hover:text-sidebar-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-4 space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileSidebar(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === item.id
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-amber"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 overflow-auto">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center gap-3 p-4 border-b border-border bg-white sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setMobileSidebar(true)}
            className="p-2 rounded-lg hover:bg-muted"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-bold font-display text-foreground">Admin Panel</span>
        </div>

        <div className="p-6 max-w-7xl mx-auto">
          {/* ─── DASHBOARD TAB ─── */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <h1 className="text-2xl font-bold font-display text-foreground">Dashboard</h1>

              {/* Stat cards */}
              {statsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {["s1", "s2", "s3", "s4"].map((k) => <StatCardSkeleton key={k} />)}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: "Total Properties",
                      value: Number(stats?.totalProperties ?? 0),
                      icon: <Building2 className="h-6 w-6" />,
                      color: "text-primary bg-primary/10",
                    },
                    {
                      label: "Total Bookings",
                      value: Number(stats?.totalBookings ?? 0),
                      icon: <CalendarCheck className="h-6 w-6" />,
                      color: "text-secondary bg-secondary/10",
                    },
                    {
                      label: "Total Users",
                      value: Number(stats?.totalUsers ?? 0),
                      icon: <Users className="h-6 w-6" />,
                      color: "text-emerald-600 bg-emerald-50",
                    },
                    {
                      label: "Total Revenue",
                      value: `$${(stats?.totalRevenue ?? 0).toLocaleString()}`,
                      icon: <DollarSign className="h-6 w-6" />,
                      color: "text-violet-600 bg-violet-50",
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="bg-white rounded-xl border border-border p-5 shadow-card"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-muted-foreground font-medium">
                          {stat.label}
                        </span>
                        <div className={`p-2 rounded-lg ${stat.color}`}>{stat.icon}</div>
                      </div>
                      <div className="text-2xl font-bold font-display text-foreground">
                        {stat.value}
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <TrendingUp className="h-3 w-3 text-emerald-500" />
                        <span className="text-xs text-muted-foreground">All time</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Recent bookings */}
              <div className="bg-white rounded-xl border border-border shadow-card">
                <div className="p-5 border-b border-border">
                  <h2 className="font-bold font-display text-foreground">Recent Bookings</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left px-5 py-3 text-muted-foreground font-medium">ID</th>
                        <th className="text-left px-5 py-3 text-muted-foreground font-medium">Property</th>
                        <th className="text-left px-5 py-3 text-muted-foreground font-medium">Check-In</th>
                        <th className="text-left px-5 py-3 text-muted-foreground font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookingsLoading
                        ? ["r1", "r2", "r3"].map((k) => <TableRowSkeleton key={k} cols={4} />)
                        : bookings.slice(0, 5).map((b) => (
                            <tr key={b.id.toString()} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                              <td className="px-5 py-3 text-muted-foreground">#{Number(b.id)}</td>
                              <td className="px-5 py-3">
                                {properties.find((p) => p.id.toString() === b.propertyId.toString())?.title ?? `Property #${Number(b.propertyId)}`}
                              </td>
                              <td className="px-5 py-3 text-muted-foreground">{b.checkIn}</td>
                              <td className="px-5 py-3">
                                <BookingStatusBadge status={b.status} />
                              </td>
                            </tr>
                          ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ─── PROPERTIES TAB ─── */}
          {activeTab === "properties" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold font-display text-foreground">Properties</h1>
                <button
                  type="button"
                  onClick={openAddModal}
                  className="flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-5 py-2.5 rounded-xl text-sm hover:opacity-90 active:scale-95 transition-all shadow-blue"
                >
                  <Plus className="h-4 w-4" />
                  Add Property
                </button>
              </div>

              <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Title</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Location</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Price</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Type</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Status</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {propsLoading
                        ? ["r1", "r2", "r3", "r4"].map((k) => <TableRowSkeleton key={k} cols={6} />)
                        : properties.map((p) => (
                            <tr key={p.id.toString()} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                              <td className="px-5 py-3.5">
                                <div className="font-medium text-foreground line-clamp-1 max-w-48">{p.title}</div>
                                {p.isFeatured && (
                                  <span className="text-xs text-secondary font-medium">★ Featured</span>
                                )}
                              </td>
                              <td className="px-5 py-3.5 text-muted-foreground">{p.city}</td>
                              <td className="px-5 py-3.5 font-semibold text-primary">${p.price.toLocaleString()}</td>
                              <td className="px-5 py-3.5 text-muted-foreground capitalize">{p.propertyType}</td>
                              <td className="px-5 py-3.5">
                                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                                  p.status === PropertyStatus.for_rent ? "badge-rent" : "badge-sale"
                                }`}>
                                  {p.status === PropertyStatus.for_rent ? "For Rent" : "For Sale"}
                                </span>
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(p)}
                                    className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                    title="Edit"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteConfirm(p.id)}
                                    className="p-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                                    title="Delete"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ─── BOOKINGS TAB ─── */}
          {activeTab === "bookings" && (
            <div className="space-y-6">
              <h1 className="text-2xl font-bold font-display text-foreground">Bookings</h1>

              <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">ID</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Property</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Check-In</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Check-Out</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Status</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookingsLoading
                        ? ["r1", "r2", "r3"].map((k) => <TableRowSkeleton key={k} cols={6} />)
                        : bookings.map((b) => (
                            <tr key={b.id.toString()} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                              <td className="px-5 py-3.5 text-muted-foreground">#{Number(b.id)}</td>
                              <td className="px-5 py-3.5 max-w-40">
                                <span className="line-clamp-1">
                                  {properties.find((p) => p.id.toString() === b.propertyId.toString())?.title ?? `#${Number(b.propertyId)}`}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-muted-foreground">{b.checkIn}</td>
                              <td className="px-5 py-3.5 text-muted-foreground">{b.checkOut}</td>
                              <td className="px-5 py-3.5">
                                <BookingStatusBadge status={b.status} />
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-1.5">
                                  {b.status !== BookingStatus.confirmed && (
                                    <button
                                      type="button"
                                      onClick={() => handleBookingStatus(b.id, BookingStatus.confirmed)}
                                      className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                                      title="Confirm"
                                    >
                                      <CheckCircle className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                  {b.status !== BookingStatus.pending && (
                                    <button
                                      type="button"
                                      onClick={() => handleBookingStatus(b.id, BookingStatus.pending)}
                                      className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors"
                                      title="Set Pending"
                                    >
                                      <Clock className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                  {b.status !== BookingStatus.cancelled && (
                                    <button
                                      type="button"
                                      onClick={() => handleBookingStatus(b.id, BookingStatus.cancelled)}
                                      className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                      title="Cancel"
                                    >
                                      <XCircle className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ─── USERS TAB ─── */}
          {activeTab === "users" && (
            <div className="space-y-6">
              <h1 className="text-2xl font-bold font-display text-foreground">Users</h1>

              <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Name</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Email</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Phone</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Role</th>
                        <th className="text-left px-5 py-3.5 text-muted-foreground font-medium">Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersLoading
                        ? ["r1", "r2", "r3"].map((k) => <TableRowSkeleton key={k} cols={5} />)
                        : users.map((u) => (
                            <tr key={u.id.toString()} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
                                    {u.fullName.charAt(0).toUpperCase()}
                                  </div>
                                  <span className="font-medium text-foreground">{u.fullName}</span>
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-muted-foreground">{u.email}</td>
                              <td className="px-5 py-3.5 text-muted-foreground">{u.phone || "—"}</td>
                              <td className="px-5 py-3.5">
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                                  u.role === "admin"
                                    ? "bg-purple-50 text-purple-700 border border-purple-100"
                                    : u.role === "owner"
                                    ? "bg-blue-50 text-blue-700 border border-blue-100"
                                    : "bg-gray-50 text-gray-700 border border-gray-100"
                                }`}>
                                  {u.role.charAt(0).toUpperCase() + u.role.slice(1)}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-muted-foreground">
                                {new Date(Number(u.createdAt) / 1_000_000).toLocaleDateString()}
                              </td>
                            </tr>
                          ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ─── PROPERTY MODAL ─── */}
      <Dialog open={showPropertyModal} onOpenChange={(o) => !o && setShowPropertyModal(false)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {editingProperty ? "Edit Property" : "Add New Property"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handlePropertySubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="propTitle" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Title *
                </label>
                <input
                  id="propTitle"
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData((d) => ({ ...d, title: e.target.value }))}
                  required
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="propDesc" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Description
                </label>
                <textarea
                  id="propDesc"
                  value={formData.description}
                  onChange={(e) => setFormData((d) => ({ ...d, description: e.target.value }))}
                  rows={3}
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary resize-none"
                />
              </div>

              <div>
                <label htmlFor="propPrice" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Price ($) *
                </label>
                <input
                  id="propPrice"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData((d) => ({ ...d, price: e.target.value }))}
                  required
                  min="0"
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="propLocation" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Location *
                </label>
                <input
                  id="propLocation"
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData((d) => ({ ...d, location: e.target.value }))}
                  required
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="propCity" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  City *
                </label>
                <input
                  id="propCity"
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData((d) => ({ ...d, city: e.target.value }))}
                  required
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="propType" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Property Type
                </label>
                <select
                  id="propType"
                  value={formData.propertyType}
                  onChange={(e) =>
                    setFormData((d) => ({ ...d, propertyType: e.target.value as PropertyType }))
                  }
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary bg-white"
                >
                  {Object.values(PropertyType).map((t) => (
                    <option key={t} value={t}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="propStatus" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Status
                </label>
                <select
                  id="propStatus"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData((d) => ({ ...d, status: e.target.value as PropertyStatus }))
                  }
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary bg-white"
                >
                  <option value={PropertyStatus.for_rent}>For Rent</option>
                  <option value={PropertyStatus.for_sale}>For Sale</option>
                </select>
              </div>

              <div>
                <label htmlFor="propBeds" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Bedrooms
                </label>
                <input
                  id="propBeds"
                  type="number"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData((d) => ({ ...d, bedrooms: e.target.value }))}
                  min="0"
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="propBaths" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Bathrooms
                </label>
                <input
                  id="propBaths"
                  type="number"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData((d) => ({ ...d, bathrooms: e.target.value }))}
                  min="0"
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="propArea" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Area (sqft)
                </label>
                <input
                  id="propArea"
                  type="number"
                  value={formData.area}
                  onChange={(e) => setFormData((d) => ({ ...d, area: e.target.value }))}
                  min="0"
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="propYear" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Year Built
                </label>
                <input
                  id="propYear"
                  type="number"
                  value={formData.yearBuilt}
                  onChange={(e) => setFormData((d) => ({ ...d, yearBuilt: e.target.value }))}
                  min="1800"
                  max={new Date().getFullYear()}
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-muted-foreground mb-2">Amenities (quick-add)</p>
                <div className="flex flex-wrap gap-2 mb-2">
                  {COMMON_AMENITIES.map((a) => {
                    const isSelected = formData.amenities.toLowerCase().includes(a.toLowerCase());
                    return (
                      <button
                        key={a}
                        type="button"
                        onClick={() => {
                          const current = parseAmenities(formData.amenities);
                          if (isSelected) {
                            setFormData((d) => ({
                              ...d,
                              amenities: current.filter((x) => x.toLowerCase() !== a.toLowerCase()).join(", "),
                            }));
                          } else {
                            setFormData((d) => ({
                              ...d,
                              amenities: [...current, a].join(", "),
                            }));
                          }
                        }}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                          isSelected
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-border hover:border-primary/50 text-muted-foreground"
                        }`}
                      >
                        {a}
                      </button>
                    );
                  })}
                </div>
                <label htmlFor="propAmenities" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Or type amenities (comma-separated)
                </label>
                <input
                  id="propAmenities"
                  type="text"
                  value={formData.amenities}
                  onChange={(e) => setFormData((d) => ({ ...d, amenities: e.target.value }))}
                  placeholder="WiFi, Parking, Pool..."
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="propImages" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Image URLs (one per line)
                </label>
                <textarea
                  id="propImages"
                  value={formData.images}
                  onChange={(e) => setFormData((d) => ({ ...d, images: e.target.value }))}
                  rows={3}
                  placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
                  className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary resize-none"
                />
              </div>

              <div className="sm:col-span-2 flex items-center gap-3">
                <input
                  id="propFeatured"
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData((d) => ({ ...d, isFeatured: e.target.checked }))}
                  className="w-4 h-4 accent-primary rounded"
                />
                <label htmlFor="propFeatured" className="text-sm font-medium text-foreground">
                  Feature this property on homepage
                </label>
              </div>
            </div>

            <div className="flex gap-3 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setShowPropertyModal(false)}
                className="flex-1 border border-border rounded-xl py-2.5 text-sm font-medium hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="flex-1 bg-primary text-primary-foreground font-semibold py-2.5 rounded-xl text-sm hover:opacity-90 transition-all shadow-blue flex items-center justify-center gap-2"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  editingProperty ? "Save Changes" : "Add Property"
                )}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ─── DELETE CONFIRM ─── */}
      {deleteConfirm !== null && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          role="presentation"
        >
          <button
            type="button"
            className="absolute inset-0 cursor-default"
            onClick={() => setDeleteConfirm(null)}
            aria-label="Close dialog"
          />
          <div
            className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl relative z-10"
            role="dialog"
            aria-modal="true"
            aria-label="Confirm deletion"
          >
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-center font-display text-foreground mb-2">
              Delete Property
            </h3>
            <p className="text-sm text-muted-foreground text-center mb-6">
              This action cannot be undone. The property will be permanently removed.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-border rounded-xl py-2.5 text-sm font-medium hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleteProperty.isPending}
                className="flex-1 bg-destructive text-destructive-foreground font-semibold py-2.5 rounded-xl text-sm hover:opacity-90 flex items-center justify-center gap-2"
              >
                {deleteProperty.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const styles = {
    [BookingStatus.pending]: "bg-amber-50 text-amber-700 border border-amber-100",
    [BookingStatus.confirmed]: "bg-emerald-50 text-emerald-700 border border-emerald-100",
    [BookingStatus.cancelled]: "bg-red-50 text-red-700 border border-red-100",
  };
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${styles[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
