import React, { useState, useEffect, useCallback } from "react";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import {
  Home,
  Building2,
  Info,
  LogIn,
  UserPlus,
  LogOut,
  User,
  Menu,
  X,
  ChevronDown,
  Shield,
} from "lucide-react";

import { HomePage } from "./pages/HomePage";
import { PropertiesPage } from "./pages/PropertiesPage";
import { PropertyDetailPage } from "./pages/PropertyDetailPage";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { AdminPage } from "./pages/AdminPage";
import { BookingModal } from "./components/BookingModal";
import { useGetMe, useIsCallerAdmin, useAllProperties } from "./hooks/useQueries";
import { UserProfile } from "./backend.d";

type Page =
  | "home"
  | "properties"
  | "property-detail"
  | "login"
  | "signup"
  | "admin"
  | "about";

interface NavLink {
  label: string;
  page: Page;
  icon: React.ReactNode;
}

const NAV_LINKS: NavLink[] = [
  { label: "Home", page: "home", icon: <Home className="h-4 w-4" /> },
  { label: "Properties", page: "properties", icon: <Building2 className="h-4 w-4" /> },
  { label: "About", page: "about", icon: <Info className="h-4 w-4" /> },
];

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [selectedPropertyId, setSelectedPropertyId] = useState<bigint | null>(null);
  const [initialFilters, setInitialFilters] = useState<Record<string, string>>({});
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [bookingModalPropertyId, setBookingModalPropertyId] = useState<bigint | null>(null);

  // Backend data
  const { data: meData } = useGetMe();
  const { data: isAdmin } = useIsCallerAdmin();
  const { data: allProperties = [] } = useAllProperties();

  // Sync user from backend
  useEffect(() => {
    if (meData !== undefined) {
      setCurrentUser(meData);
    }
  }, [meData]);

  // Navbar scroll effect
  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 40);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-user-dropdown]")) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  const navigate = useCallback((page: Page) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  function handleViewDetails(id: bigint) {
    setSelectedPropertyId(id);
    navigate("property-detail");
  }

  function handleBook(id: bigint) {
    if (!currentUser) {
      navigate("login");
      toast.info("Please log in to book a property.");
      return;
    }
    setBookingModalPropertyId(id);
  }

  function handleNavigateProperties(params?: Record<string, string>) {
    if (params) setInitialFilters(params);
    else setInitialFilters({});
    navigate("properties");
  }

  function handleLoginSuccess(user: UserProfile) {
    setCurrentUser(user);
    toast.success(`Welcome back, ${user.fullName.split(" ")[0]}!`);
    navigate("home");
  }

  function handleSignupSuccess(user: UserProfile) {
    setCurrentUser(user);
    toast.success(`Account created! Welcome, ${user.fullName.split(" ")[0]}!`);
    navigate("home");
  }

  function handleLogout() {
    setCurrentUser(null);
    setUserDropdownOpen(false);
    navigate("home");
    toast.info("You've been signed out.");
  }

  function handleBookingSuccess() {
    setBookingModalPropertyId(null);
    toast.success("Booking submitted successfully! We'll be in touch soon.");
  }

  function handleRequireLogin() {
    navigate("login");
    toast.info("Please sign in to make a booking.");
  }

  const isOnHero = currentPage === "home" && !scrolled;
  const bookingProperty =
    bookingModalPropertyId !== null
      ? allProperties.find((p) => p.id.toString() === bookingModalPropertyId?.toString()) ?? null
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-background font-body">
      {/* ── NAVBAR ── */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isOnHero
            ? "bg-transparent"
            : scrolled
            ? "navbar-glass shadow-lg"
            : "bg-white border-b border-border shadow-xs"
        }`}
      >
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              type="button"
              onClick={() => navigate("home")}
              className="flex items-center gap-2.5 shrink-0"
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-blue transition-colors ${
                  isOnHero || scrolled ? "bg-secondary" : "bg-primary"
                }`}
              >
                <Home className="h-4.5 w-4.5 text-white" />
              </div>
              <span
                className={`text-xl font-bold font-display transition-colors ${
                  isOnHero || scrolled ? "text-white" : "text-foreground"
                }`}
              >
                DreamHome
              </span>
            </button>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.page}
                  type="button"
                  onClick={() => navigate(link.page)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === link.page
                      ? isOnHero || scrolled
                        ? "bg-white/20 text-white"
                        : "bg-primary/10 text-primary"
                      : isOnHero || scrolled
                      ? "text-white/80 hover:text-white hover:bg-white/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {link.label}
                </button>
              ))}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate("admin")}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === "admin"
                      ? isOnHero || scrolled
                        ? "bg-white/20 text-white"
                        : "bg-secondary/10 text-secondary"
                      : isOnHero || scrolled
                      ? "text-white/80 hover:text-white hover:bg-white/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <Shield className="h-4 w-4" />
                  Admin
                </button>
              )}
            </nav>

            {/* Auth buttons */}
            <div className="hidden md:flex items-center gap-3">
              {currentUser ? (
                <div className="relative" data-user-dropdown>
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isOnHero || scrolled
                        ? "bg-white/15 text-white hover:bg-white/25"
                        : "bg-muted text-foreground hover:bg-accent"
                    }`}
                    data-user-dropdown
                  >
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                      {currentUser.fullName.charAt(0).toUpperCase()}
                    </div>
                    <span className="max-w-24 truncate">{currentUser.fullName.split(" ")[0]}</span>
                    <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 bg-white rounded-xl border border-border shadow-card-hover py-1.5 min-w-40 z-50">
                      <div className="px-4 py-2.5 border-b border-border">
                        <div className="text-sm font-semibold text-foreground truncate">
                          {currentUser.fullName}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">{currentUser.email}</div>
                      </div>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-destructive hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => navigate("login")}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isOnHero || scrolled
                        ? "text-white/80 hover:text-white hover:bg-white/10"
                        : "text-foreground hover:bg-muted"
                    }`}
                  >
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("signup")}
                    className="flex items-center gap-1.5 bg-secondary text-secondary-foreground font-semibold px-5 py-2 rounded-xl text-sm hover:opacity-90 active:scale-95 transition-all shadow-amber"
                  >
                    <UserPlus className="h-4 w-4" />
                    Sign Up
                  </button>
                </>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden p-2 rounded-lg transition-colors ${
                isOnHero || scrolled ? "text-white hover:bg-white/10" : "text-foreground hover:bg-muted"
              }`}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-border shadow-lg">
            <nav className="container mx-auto px-6 py-4 space-y-1">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.page}
                  type="button"
                  onClick={() => navigate(link.page)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    currentPage === link.page
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  {link.icon}
                  {link.label}
                </button>
              ))}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate("admin")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <Shield className="h-4 w-4" />
                  Admin
                </button>
              )}
              <div className="pt-2 border-t border-border space-y-2">
                {currentUser ? (
                  <div>
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-muted">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-sm font-bold">
                        {currentUser.fullName.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{currentUser.fullName}</div>
                        <div className="text-xs text-muted-foreground">{currentUser.email}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-destructive hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate("login")}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-foreground hover:bg-muted"
                    >
                      <LogIn className="h-4 w-4" />
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("signup")}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold bg-secondary text-secondary-foreground hover:opacity-90"
                    >
                      <UserPlus className="h-4 w-4" />
                      Sign Up
                    </button>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ── MAIN CONTENT ── */}
      <main className={`flex-1 ${currentPage !== "home" ? "pt-16" : ""}`}>
        {currentPage === "home" && (
          <HomePage
            onViewDetails={handleViewDetails}
            onBook={handleBook}
            onNavigateProperties={handleNavigateProperties}
            isLoggedIn={!!currentUser}
          />
        )}

        {currentPage === "properties" && (
          <PropertiesPage
            onViewDetails={handleViewDetails}
            onBook={handleBook}
            initialFilters={initialFilters}
          />
        )}

        {currentPage === "property-detail" && selectedPropertyId !== null && (
          <PropertyDetailPage
            propertyId={selectedPropertyId}
            onBack={() => navigate("properties")}
            onViewDetails={handleViewDetails}
            onBook={handleBook}
            isLoggedIn={!!currentUser}
            onRequireLogin={handleRequireLogin}
            onBookingSuccess={handleBookingSuccess}
          />
        )}

        {currentPage === "login" && (
          <LoginPage
            onLoginSuccess={handleLoginSuccess}
            onNavigateSignup={() => navigate("signup")}
            onNavigateHome={() => navigate("home")}
          />
        )}

        {currentPage === "signup" && (
          <SignupPage
            onSignupSuccess={handleSignupSuccess}
            onNavigateLogin={() => navigate("login")}
            onNavigateHome={() => navigate("home")}
          />
        )}

        {currentPage === "admin" && <AdminPage />}

        {currentPage === "about" && (
          <div className="container mx-auto px-6 py-20 max-w-3xl">
            <div className="text-center mb-12">
              <h1 className="text-4xl font-bold font-display text-foreground mb-4">
                About DreamHome
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed">
                We&apos;re on a mission to make finding your perfect home simple, transparent, and
                stress-free.
              </p>
            </div>
            <div className="grid gap-8">
              {[
                {
                  title: "Our Story",
                  text: "Founded in 2014, DreamHome started as a small team passionate about fixing the broken real estate search experience. Today we&apos;re helping thousands of families find their perfect home every month across 50+ cities.",
                },
                {
                  title: "Our Mission",
                  text: "We believe everyone deserves to find a home they love. Our platform combines smart technology with human expertise to deliver a property search experience that&apos;s faster, fairer, and more personal.",
                },
                {
                  title: "Our Values",
                  text: "Transparency in pricing. Honesty in listings. Respect for both tenants and owners. We hold ourselves to the highest standards because your home search deserves nothing less.",
                },
              ].map((section) => (
                <div key={section.title} className="bg-white rounded-2xl p-8 border border-border shadow-card">
                  <h2 className="text-xl font-bold font-display text-foreground mb-3">
                    {section.title}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">{section.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => handleNavigateProperties()}
                className="bg-primary text-primary-foreground font-semibold px-8 py-3.5 rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-blue"
              >
                Browse Properties
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ── FOOTER ── */}
      {currentPage !== "admin" && (
        <footer
          className="text-white py-12"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.14 0.04 252) 0%, oklch(0.18 0.06 255) 100%)",
          }}
        >
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
              {/* Brand */}
              <div className="md:col-span-2">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-9 h-9 bg-secondary rounded-xl flex items-center justify-center">
                    <Home className="h-4.5 w-4.5 text-secondary-foreground" />
                  </div>
                  <span className="text-xl font-bold font-display">DreamHome</span>
                </div>
                <p className="text-white/60 text-sm leading-relaxed max-w-xs">
                  Your trusted real estate platform connecting people with their perfect homes
                  across 50+ cities.
                </p>
                <div className="flex items-center gap-3 mt-4">
                  {["Twitter", "Facebook", "Instagram", "LinkedIn"].map((social) => (
                    <button
                      key={social}
                      type="button"
                      className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-center"
                      aria-label={social}
                    >
                      <User className="h-3.5 w-3.5 text-white/70" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="text-sm font-bold mb-4">Quick Links</h3>
                <ul className="space-y-2">
                  {[
                    { label: "Home", page: "home" as Page },
                    { label: "Properties", page: "properties" as Page },
                    { label: "About", page: "about" as Page },
                  ].map((link) => (
                    <li key={link.label}>
                      <button
                        type="button"
                        onClick={() => navigate(link.page)}
                        className="text-white/60 hover:text-white text-sm transition-colors"
                      >
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact */}
              <div>
                <h3 className="text-sm font-bold mb-4">Contact</h3>
                <ul className="space-y-2 text-sm text-white/60">
                  <li>support@dreamhome.io</li>
                  <li>+1 (888) 555-0100</li>
                  <li>New York, NY 10001</li>
                </ul>
              </div>
            </div>

            <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
              <p>© {new Date().getFullYear()} DreamHome. All rights reserved.</p>
              <p>
                Built with love using{" "}
                <a
                  href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white/70 underline"
                >
                  caffeine.ai
                </a>
              </p>
            </div>
          </div>
        </footer>
      )}

      {/* ── BOOKING MODAL ── */}
      <BookingModal
        property={bookingProperty}
        open={bookingModalPropertyId !== null}
        onClose={() => setBookingModalPropertyId(null)}
        onSuccess={handleBookingSuccess}
        onRequireLogin={handleRequireLogin}
        isLoggedIn={!!currentUser}
      />

      {/* Toast notifications */}
      <Toaster position="top-right" richColors />
    </div>
  );
}
