import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  MapPin,
  Building2,
  TrendingUp,
  Shield,
  Star,
  ChevronRight,
  Home,
  Users,
  Award,
} from "lucide-react";
import { PropertyCard } from "../components/PropertyCard";
import { PropertyGridSkeleton } from "../components/LoadingSkeleton";
import { useFeaturedProperties } from "../hooks/useQueries";
import { Property } from "../backend.d";

interface HomePageProps {
  onViewDetails: (id: bigint) => void;
  onBook: (id: bigint) => void;
  onNavigateProperties: (params?: Record<string, string>) => void;
  isLoggedIn: boolean;
}

const SERVICES = [
  {
    icon: <Search className="h-7 w-7" />,
    title: "Find Your Property",
    description:
      "Browse thousands of verified listings across the country. Use smart filters to find your perfect match in minutes.",
    color: "bg-blue-50 text-primary",
  },
  {
    icon: <Building2 className="h-7 w-7" />,
    title: "Property Management",
    description:
      "Full-service management for landlords. We handle everything from tenant screening to maintenance requests.",
    color: "bg-amber-50 text-secondary",
  },
  {
    icon: <TrendingUp className="h-7 w-7" />,
    title: "Investment Guide",
    description:
      "Expert insights and market data to help you make smart real estate investment decisions.",
    color: "bg-emerald-50 text-emerald-600",
  },
];

const TESTIMONIALS = [
  {
    name: "Sarah Mitchell",
    role: "Homeowner",
    avatar: "SM",
    rating: 5,
    text: "Found my dream apartment in just 3 days! The search tools are incredibly intuitive and the booking process was seamless from start to finish.",
  },
  {
    name: "Marcus Thompson",
    role: "Property Investor",
    avatar: "MT",
    rating: 5,
    text: "Listed my three properties and got qualified tenants within a week. The platform is professional and the support team is outstanding.",
  },
  {
    name: "Priya Sharma",
    role: "Tenant",
    avatar: "PS",
    rating: 5,
    text: "Moving to a new city was stressful until I found DreamHome. The neighborhood insights and virtual tours made it easy to choose confidently.",
  },
];

const STATS = [
  { value: "500+", label: "Properties", icon: <Home className="h-5 w-5" /> },
  { value: "200+", label: "Happy Clients", icon: <Users className="h-5 w-5" /> },
  { value: "50+", label: "Cities", icon: <MapPin className="h-5 w-5" /> },
  { value: "10+", label: "Years Experience", icon: <Award className="h-5 w-5" /> },
];

function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.15 },
    );

    const elements = ref.current?.querySelectorAll(".reveal");
    elements?.forEach((el) => { observer.observe(el); });

    return () => observer.disconnect();
  }, []);
  return ref;
}

export function HomePage({ onViewDetails, onBook, onNavigateProperties, isLoggedIn }: HomePageProps) {
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("all");
  const [budget, setBudget] = useState("any");
  const { data: featuredProperties, isLoading } = useFeaturedProperties();
  const sectionRef = useScrollReveal();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params: Record<string, string> = {};
    if (location) params.location = location;
    if (propertyType !== "all") params.type = propertyType;
    if (budget !== "any") params.budget = budget;
    onNavigateProperties(params);
  }

  return (
    <div ref={sectionRef} className="min-h-screen">
      {/* ── HERO SECTION ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background image with overlay */}
        <div className="absolute inset-0">
          <img
            src="/assets/generated/hero-house.dim_1920x1080.jpg"
            alt="Luxury home"
            className="w-full h-full object-cover"
          />
          <div className="hero-overlay absolute inset-0" />
        </div>

        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-20"
            style={{
              background:
                "radial-gradient(circle, oklch(0.75 0.17 82) 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full opacity-15"
            style={{
              background:
                "radial-gradient(circle, oklch(0.48 0.18 252) 0%, transparent 70%)",
            }}
          />
        </div>

        <div className="relative z-10 container mx-auto px-6 text-center pt-20">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-full px-4 py-2 text-sm font-medium mb-6 animate-fade-in">
            <Shield className="h-4 w-4 text-secondary" />
            Trusted by 200+ happy families
          </div>

          {/* Heading */}
          <h1
            className="text-5xl md:text-7xl font-bold font-display text-white mb-6 leading-tight animate-fade-in-up"
            style={{ textShadow: "0 2px 20px oklch(0.1 0.05 252 / 0.5)" }}
          >
            Find Your
            <br />
            <span
              className="font-editorial italic"
              style={{ color: "oklch(0.85 0.17 82)" }}
            >
              Dream Home
            </span>
          </h1>

          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10 animate-fade-in-up animation-delay-200">
            Discover premium properties across 50+ cities. Whether you&apos;re renting or buying,
            we have the perfect home waiting for you.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="bg-white rounded-2xl p-3 max-w-4xl mx-auto shadow-2xl animate-fade-in-up animation-delay-300"
          >
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 flex items-center gap-2 px-3">
                <MapPin className="h-5 w-5 text-primary shrink-0" />
                <input
                  type="text"
                  placeholder="Enter city or neighborhood..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full text-foreground placeholder:text-muted-foreground bg-transparent text-sm py-2 outline-none"
                />
              </div>

              <div className="w-px bg-border hidden md:block self-stretch my-2" />

              <div className="flex-1 flex items-center gap-2 px-3">
                <Building2 className="h-5 w-5 text-primary shrink-0" />
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full text-foreground bg-transparent text-sm py-2 outline-none cursor-pointer"
                >
                  <option value="all">All Types</option>
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="villa">Villa</option>
                  <option value="studio">Studio</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>

              <div className="w-px bg-border hidden md:block self-stretch my-2" />

              <div className="flex-1 flex items-center gap-2 px-3">
                <TrendingUp className="h-5 w-5 text-primary shrink-0" />
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full text-foreground bg-transparent text-sm py-2 outline-none cursor-pointer"
                >
                  <option value="any">Any Budget</option>
                  <option value="under500">Under $500</option>
                  <option value="500-1000">$500 – $1,000</option>
                  <option value="1000-2000">$1,000 – $2,000</option>
                  <option value="2000-5000">$2,000 – $5,000</option>
                  <option value="5000plus">$5,000+</option>
                </select>
              </div>

              <button
                type="submit"
                className="bg-secondary text-secondary-foreground font-semibold px-8 py-3 rounded-xl hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 justify-center shadow-amber whitespace-nowrap"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </div>
          </form>

          {/* Quick links */}
          <div className="flex items-center justify-center gap-4 mt-8 text-white/70 text-sm animate-fade-in-up animation-delay-400">
            <span>Popular:</span>
            {["New York", "Miami", "Los Angeles", "Chicago"].map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setLocation(city);
                  onNavigateProperties({ location: city });
                }}
                className="hover:text-white transition-colors underline underline-offset-2"
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/50 animate-bounce">
          <div className="w-5 h-8 border-2 border-white/30 rounded-full flex items-start justify-center pt-1.5">
            <div className="w-1 h-2 bg-white/60 rounded-full" />
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="stat-bar text-white py-8">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-2">
                  <span className="opacity-80">{stat.icon}</span>
                  <span className="text-3xl font-bold font-display">{stat.value}</span>
                </div>
                <span className="text-white/80 text-sm font-medium">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED PROPERTIES ── */}
      <section className="py-20 container mx-auto px-6">
        <div className="reveal text-center mb-12">
          <div className="inline-flex items-center gap-2 text-primary text-sm font-semibold bg-primary/5 border border-primary/10 rounded-full px-4 py-2 mb-4">
            <Star className="h-4 w-4" />
            Hand-picked Listings
          </div>
          <h2 className="text-4xl font-bold font-display text-foreground mb-4">
            Featured Properties
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Discover our curated selection of premium homes and apartments, chosen for their
            exceptional value and quality.
          </p>
        </div>

        {isLoading ? (
          <PropertyGridSkeleton count={6} />
        ) : featuredProperties && featuredProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProperties.slice(0, 6).map((property: Property) => (
              <div key={property.id.toString()} className="reveal">
                <PropertyCard
                  property={property}
                  onViewDetails={onViewDetails}
                  onBook={onBook}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Building2 className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No featured properties at the moment. Check back soon!</p>
          </div>
        )}

        {featuredProperties && featuredProperties.length > 0 && (
          <div className="text-center mt-10 reveal">
            <button
              type="button"
              onClick={() => onNavigateProperties()}
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-8 py-3.5 rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-blue"
            >
              View All Properties
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>

      {/* ── SERVICES SECTION ── */}
      <section className="py-20 section-alt">
        <div className="container mx-auto px-6">
          <div className="reveal text-center mb-12">
            <div className="inline-flex items-center gap-2 text-secondary text-sm font-semibold bg-secondary/10 border border-secondary/20 rounded-full px-4 py-2 mb-4">
              What We Offer
            </div>
            <h2 className="text-4xl font-bold font-display text-foreground mb-4">Our Services</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Everything you need to find, rent, or manage properties — all in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SERVICES.map((service, i) => (
              <div
                key={service.title}
                className={`reveal animation-delay-${i * 100 + 100} bg-white rounded-2xl p-8 shadow-card border border-border hover:shadow-card-hover transition-all duration-300`}
              >
                <div className={`inline-flex p-4 rounded-xl ${service.color} mb-6`}>
                  {service.icon}
                </div>
                <h3 className="text-xl font-bold font-display text-foreground mb-3">
                  {service.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT SECTION ── */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Image side */}
            <div className="reveal relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="/assets/generated/property-villa.dim_800x600.jpg"
                  alt="Beautiful property"
                  className="w-full h-96 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 to-transparent" />
              </div>
              {/* Floating stat card */}
              <div className="absolute -bottom-6 -right-6 bg-white rounded-xl p-5 shadow-card-hover border border-border">
                <div className="text-3xl font-bold font-display text-primary mb-1">98%</div>
                <div className="text-sm text-muted-foreground font-medium">Client Satisfaction</div>
              </div>
              <div className="absolute -top-6 -left-6 bg-secondary rounded-xl p-5 shadow-amber">
                <div className="text-3xl font-bold text-secondary-foreground mb-1">10+</div>
                <div className="text-sm text-secondary-foreground/80 font-medium">Years of Trust</div>
              </div>
            </div>

            {/* Text side */}
            <div className="reveal animation-delay-200 space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 text-primary text-sm font-semibold bg-primary/5 border border-primary/10 rounded-full px-4 py-2 mb-4">
                  About DreamHome
                </div>
                <h2 className="text-4xl font-bold font-display text-foreground mb-4 leading-tight">
                  Your Trusted Partner in{" "}
                  <span className="font-editorial italic text-secondary">Real Estate</span>
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  DreamHome has been connecting people with their perfect properties for over a
                  decade. We combine cutting-edge technology with personalized service to make
                  your property journey simple, transparent, and stress-free.
                </p>
              </div>

              <ul className="space-y-3">
                {[
                  "Verified listings with professional photography",
                  "Transparent pricing with no hidden fees",
                  "Dedicated support team available 7 days a week",
                  "Smart matching algorithm for personalized results",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm">
                    <div className="w-5 h-5 rounded-full bg-secondary/20 flex items-center justify-center shrink-0 mt-0.5">
                      <div className="w-2 h-2 rounded-full bg-secondary" />
                    </div>
                    <span className="text-foreground">{point}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => onNavigateProperties()}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-7 py-3.5 rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-blue"
              >
                Explore Properties
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-20 section-alt">
        <div className="container mx-auto px-6">
          <div className="reveal text-center mb-12">
            <div className="inline-flex items-center gap-2 text-emerald-600 text-sm font-semibold bg-emerald-50 border border-emerald-100 rounded-full px-4 py-2 mb-4">
              <Star className="h-4 w-4" />
              Client Stories
            </div>
            <h2 className="text-4xl font-bold font-display text-foreground mb-4">
              What Our Clients Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((testimonial, i) => (
              <div
                key={testimonial.name}
                className={`reveal animation-delay-${i * 100 + 100} bg-white rounded-2xl p-7 shadow-card border border-border hover:shadow-card-hover transition-all`}
              >
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }, (_, ri) => `star-${ri}`).map((key) => (
                    <Star
                      key={key}
                      className="h-4 w-4 fill-secondary text-secondary"
                    />
                  ))}
                </div>
                <p className="text-foreground text-sm leading-relaxed mb-6 italic">
                  &ldquo;{testimonial.text}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-foreground text-sm">{testimonial.name}</div>
                    <div className="text-muted-foreground text-xs">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA SECTION ── */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div
            className="reveal rounded-3xl p-12 text-center text-white relative overflow-hidden"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.18 0.08 262) 0%, oklch(0.25 0.1 252) 50%, oklch(0.22 0.09 245) 100%)",
            }}
          >
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 20% 50%, oklch(0.75 0.17 82 / 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, oklch(0.48 0.18 252 / 0.4) 0%, transparent 50%)",
              }}
            />
            <div className="relative z-10">
              <h2 className="text-4xl font-bold font-display mb-4">Ready to Find Your Home?</h2>
              <p className="text-white/70 max-w-xl mx-auto mb-8 text-lg">
                Join thousands of happy families who found their perfect home through DreamHome.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  type="button"
                  onClick={() => onNavigateProperties()}
                  className="bg-secondary text-secondary-foreground font-semibold px-8 py-4 rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-amber"
                >
                  Browse Properties
                </button>
                {!isLoggedIn && (
                  <button
                    type="button"
                    onClick={() => {}}
                    className="bg-white/15 backdrop-blur-sm border border-white/30 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/25 transition-all"
                  >
                    Create Free Account
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
