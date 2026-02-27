import React, { useState } from "react";
import {
  MapPin,
  Bed,
  Bath,
  Maximize2,
  Calendar,
  Home,
  ChevronLeft,
  ChevronRight,
  Wifi,
  Car,
  Waves,
  Dumbbell,
  Wind,
  WashingMachine,
  Shield,
  Flame,
  Star,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { useProperty, useAllProperties, useCreateBooking } from "../hooks/useQueries";
import { PropertyDetailSkeleton, PropertyGridSkeleton } from "../components/LoadingSkeleton";
import { PropertyCard } from "../components/PropertyCard";
import { Property, PropertyStatus } from "../backend.d";

interface PropertyDetailPageProps {
  propertyId: bigint;
  onBack: () => void;
  onViewDetails: (id: bigint) => void;
  onBook: (id: bigint) => void;
  isLoggedIn: boolean;
  onRequireLogin: () => void;
  onBookingSuccess: () => void;
}

function formatPrice(price: number, status: PropertyStatus): string {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
  return status === PropertyStatus.for_rent ? `${formatted}/mo` : formatted;
}

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  wifi: <Wifi className="h-4 w-4" />,
  parking: <Car className="h-4 w-4" />,
  pool: <Waves className="h-4 w-4" />,
  gym: <Dumbbell className="h-4 w-4" />,
  ac: <Wind className="h-4 w-4" />,
  laundry: <WashingMachine className="h-4 w-4" />,
  security: <Shield className="h-4 w-4" />,
  heating: <Flame className="h-4 w-4" />,
};

function getAmenityIcon(amenity: string): React.ReactNode {
  const lower = amenity.toLowerCase();
  for (const [key, icon] of Object.entries(AMENITY_ICONS)) {
    if (lower.includes(key)) return icon;
  }
  return <Star className="h-4 w-4" />;
}

function getPropertyImages(property: Property): string[] {
  if (property.images && property.images.length > 0) {
    return property.images;
  }
  const seed = Number(property.id);
  return [
    `https://picsum.photos/seed/${seed}/1200/800`,
    `https://picsum.photos/seed/${seed + 1}/1200/800`,
    `https://picsum.photos/seed/${seed + 2}/1200/800`,
  ];
}

export function PropertyDetailPage({
  propertyId,
  onBack,
  onViewDetails,
  onBook,
  isLoggedIn,
  onRequireLogin,
  onBookingSuccess,
}: PropertyDetailPageProps) {
  const { data: property, isLoading } = useProperty(propertyId);
  const { data: allProperties = [] } = useAllProperties();
  const createBooking = useCreateBooking();

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const similarProperties = allProperties
    .filter(
      (p) =>
        p.propertyType === property?.propertyType &&
        p.id.toString() !== propertyId.toString(),
    )
    .slice(0, 3);

  async function handleBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoggedIn) {
      onRequireLogin();
      return;
    }
    try {
      await createBooking.mutateAsync({
        propertyId,
        checkIn,
        checkOut,
        message: bookingMessage,
      });
      setBookingSubmitted(true);
      onBookingSuccess();
    } catch {
      // error handled by parent
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-6 py-10">
        <PropertyDetailSkeleton />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="container mx-auto px-6 py-20 text-center">
        <h2 className="text-2xl font-bold font-display text-foreground mb-4">Property not found</h2>
        <button
          type="button"
          onClick={onBack}
          className="text-primary hover:underline font-medium"
        >
          ← Back to Properties
        </button>
      </div>
    );
  }

  const images = getPropertyImages(property);
  const isRent = property.status === PropertyStatus.for_rent;

  return (
    <div className="min-h-screen bg-background">
      {/* Back button */}
      <div className="container mx-auto px-6 py-4">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Properties
        </button>
      </div>

      <div className="container mx-auto px-6 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ── LEFT: Main content ── */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <div className="rounded-2xl overflow-hidden shadow-card-hover">
              {/* Main image */}
              <div className="relative h-72 md:h-96 group">
                <img
                  src={images[currentImageIndex]}
                  alt={`${property.title} - View ${currentImageIndex + 1}`}
                  className="w-full h-full object-cover transition-opacity duration-300"
                  onError={(e) => {
                    e.currentTarget.src = `https://picsum.photos/seed/${Number(property.id) + 10}/1200/800`;
                  }}
                  aria-hidden="true"
                />

                {/* Arrows */}
                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentImageIndex((i) => (i - 1 + images.length) % images.length)
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentImageIndex((i) => (i + 1) % images.length)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                {/* Badges */}
                <div className="absolute top-4 left-4 flex gap-2">
                  <span
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full ${isRent ? "badge-rent" : "badge-sale"} bg-white`}
                  >
                    {isRent ? "For Rent" : "For Sale"}
                  </span>
                  {property.isFeatured && (
                    <span className="badge-featured text-xs font-semibold px-3 py-1.5 rounded-full">
                      ★ Featured
                    </span>
                  )}
                </div>

                {/* Counter */}
                <div className="absolute bottom-4 right-4 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full">
                  {currentImageIndex + 1} / {images.length}
                </div>
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2 p-3 bg-white border-t border-border overflow-x-auto">
                  {images.map((img) => {
                    const thumbIdx = images.indexOf(img);
                    return (
                      <button
                        key={img}
                        type="button"
                        onClick={() => setCurrentImageIndex(thumbIdx)}
                        className={`shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-colors ${
                          thumbIdx === currentImageIndex ? "border-primary" : "border-transparent"
                        }`}
                      >
                        <img
                          src={img}
                          alt={`View ${thumbIdx + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = `https://picsum.photos/seed/${Number(property.id) + thumbIdx + 20}/200/150`;
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Property Header */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                <h1 className="text-3xl font-bold font-display text-foreground">{property.title}</h1>
                <div className="text-3xl font-bold text-primary font-display whitespace-nowrap">
                  {formatPrice(property.price, property.status)}
                </div>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4 text-secondary" />
                <span>{property.location}, {property.city}</span>
              </div>
            </div>

            {/* Details grid */}
            <div className="bg-white rounded-2xl border border-border p-6 shadow-card">
              <h2 className="text-lg font-bold font-display text-foreground mb-5">
                Property Details
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  {
                    icon: <Bed className="h-5 w-5 text-primary" />,
                    label: "Bedrooms",
                    value: Number(property.bedrooms),
                  },
                  {
                    icon: <Bath className="h-5 w-5 text-primary" />,
                    label: "Bathrooms",
                    value: Number(property.bathrooms),
                  },
                  {
                    icon: <Maximize2 className="h-5 w-5 text-primary" />,
                    label: "Area",
                    value: `${property.area.toLocaleString()} sqft`,
                  },
                  {
                    icon: <Home className="h-5 w-5 text-primary" />,
                    label: "Type",
                    value: property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1),
                  },
                  {
                    icon: <Star className="h-5 w-5 text-primary" />,
                    label: "Status",
                    value: isRent ? "For Rent" : "For Sale",
                  },
                  {
                    icon: <Calendar className="h-5 w-5 text-primary" />,
                    label: "Year Built",
                    value: Number(property.yearBuilt),
                  },
                ].map((detail) => (
                  <div
                    key={detail.label}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted"
                  >
                    <div className="p-2 bg-primary/10 rounded-lg">{detail.icon}</div>
                    <div>
                      <div className="text-xs text-muted-foreground">{detail.label}</div>
                      <div className="font-semibold text-foreground text-sm">{detail.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            {property.description && (
              <div className="bg-white rounded-2xl border border-border p-6 shadow-card">
                <h2 className="text-lg font-bold font-display text-foreground mb-4">Description</h2>
                <p className="text-muted-foreground leading-relaxed text-sm">{property.description}</p>
              </div>
            )}

            {/* Amenities */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="bg-white rounded-2xl border border-border p-6 shadow-card">
                <h2 className="text-lg font-bold font-display text-foreground mb-5">Amenities</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {property.amenities.map((amenity) => (
                    <div key={amenity} className="amenity-chip">
                      {getAmenityIcon(amenity)}
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT: Booking sidebar ── */}
          <div>
            <div className="sticky top-24 bg-white rounded-2xl border border-border shadow-card-hover p-6">
              <div className="mb-5">
                <div className="text-2xl font-bold font-display text-primary mb-1">
                  {formatPrice(property.price, property.status)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {isRent ? "per month" : "total price"}
                </p>
              </div>

              {bookingSubmitted ? (
                <div className="text-center py-6">
                  <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Shield className="h-7 w-7 text-emerald-600" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2">Booking Submitted!</h3>
                  <p className="text-sm text-muted-foreground">
                    We&apos;ll get back to you within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setBookingSubmitted(false)}
                    className="mt-4 text-sm text-primary hover:underline"
                  >
                    Book again
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBooking} className="space-y-4">
                  <div>
                    <label htmlFor="detailCheckIn" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                      Check-In Date
                    </label>
                    <input
                      id="detailCheckIn"
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      min={today}
                      required
                      className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="detailCheckOut" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                      Check-Out Date
                    </label>
                    <input
                      id="detailCheckOut"
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      min={checkIn || today}
                      required
                      className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="detailMessage" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                      Message (optional)
                    </label>
                    <textarea
                      id="detailMessage"
                      value={bookingMessage}
                      onChange={(e) => setBookingMessage(e.target.value)}
                      placeholder="Tell us about your needs..."
                      rows={3}
                      className="w-full border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary resize-none transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={createBooking.isPending}
                    className="w-full bg-secondary text-secondary-foreground font-semibold py-3.5 rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-amber flex items-center justify-center gap-2"
                  >
                    {createBooking.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Booking...
                      </>
                    ) : (
                      "Book Now"
                    )}
                  </button>
                  {!isLoggedIn && (
                    <p className="text-xs text-center text-muted-foreground">
                      You&apos;ll be asked to log in before booking.
                    </p>
                  )}
                </form>
              )}

              {/* Contact info */}
              <div className="mt-5 pt-5 border-t border-border">
                <p className="text-xs text-muted-foreground text-center">
                  Questions? Contact our team at{" "}
                  <span className="text-primary font-medium">support@dreamhome.io</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── SIMILAR PROPERTIES ── */}
        {similarProperties.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold font-display text-foreground mb-6">
              Similar Properties
            </h2>
            {isLoading ? (
              <PropertyGridSkeleton count={3} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {similarProperties.map((p: Property) => (
                  <PropertyCard
                    key={p.id.toString()}
                    property={p}
                    onViewDetails={onViewDetails}
                    onBook={onBook}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
