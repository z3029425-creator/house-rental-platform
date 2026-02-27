import React from "react";
import { MapPin, Bed, Bath, Maximize2, Star } from "lucide-react";
import { Property, PropertyStatus } from "../backend.d";

interface PropertyCardProps {
  property: Property;
  onViewDetails: (id: bigint) => void;
  onBook: (id: bigint) => void;
}

function getPropertyImage(property: Property): string {
  if (property.images && property.images.length > 0) {
    return property.images[0];
  }
  const seed = Number(property.id);
  return `https://picsum.photos/seed/${seed}/800/600`;
}

function formatPrice(price: number, status: PropertyStatus): string {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
  return status === PropertyStatus.for_rent ? `${formatted}/mo` : formatted;
}

function formatPropertyType(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

export function PropertyCard({ property, onViewDetails, onBook }: PropertyCardProps) {
  const image = getPropertyImage(property);
  const price = formatPrice(property.price, property.status);
  const isRent = property.status === PropertyStatus.for_rent;

  return (
    <article className="property-card bg-white border border-border group cursor-pointer">
      {/* Image */}
      <div className="card-image relative h-52 overflow-hidden">
        <img
          src={image}
          alt={property.title}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            const target = e.currentTarget;
            target.src = `https://picsum.photos/seed/${Number(property.id) + 100}/800/600`;
          }}
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              isRent ? "badge-rent" : "badge-sale"
            }`}
          >
            {isRent ? "For Rent" : "For Sale"}
          </span>
          {property.isFeatured && (
            <span className="badge-featured text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
              <Star className="h-3 w-3" />
              Featured
            </span>
          )}
        </div>
        {/* Type badge */}
        <div className="absolute top-3 right-3">
          <span className="bg-white/90 backdrop-blur-sm text-xs font-semibold px-2.5 py-1 rounded-full text-foreground">
            {formatPropertyType(property.propertyType)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Price */}
        <div className="mb-2">
          <span className="text-2xl font-bold font-display text-primary">{price}</span>
        </div>

        {/* Title */}
        <h3 className="text-base font-semibold text-foreground mb-1.5 line-clamp-1 group-hover:text-primary transition-colors">
          {property.title}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-muted-foreground text-sm mb-4">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-secondary" />
          <span className="line-clamp-1">
            {property.location}, {property.city}
          </span>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4 pb-4 border-b border-border">
          <div className="flex items-center gap-1">
            <Bed className="h-4 w-4 text-primary/70" />
            <span className="font-medium">{Number(property.bedrooms)}</span>
            <span className="text-xs">bd</span>
          </div>
          <div className="flex items-center gap-1">
            <Bath className="h-4 w-4 text-primary/70" />
            <span className="font-medium">{Number(property.bathrooms)}</span>
            <span className="text-xs">ba</span>
          </div>
          <div className="flex items-center gap-1">
            <Maximize2 className="h-4 w-4 text-primary/70" />
            <span className="font-medium">{property.area.toLocaleString()}</span>
            <span className="text-xs">sqft</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onBook(property.id)}
            className="flex-1 bg-secondary text-secondary-foreground text-sm font-semibold py-2.5 rounded-lg hover:opacity-90 active:scale-95 transition-all shadow-amber"
          >
            Book Now
          </button>
          <button
            type="button"
            onClick={() => onViewDetails(property.id)}
            className="flex-1 bg-primary text-primary-foreground text-sm font-semibold py-2.5 rounded-lg hover:opacity-90 active:scale-95 transition-all shadow-blue"
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
}
