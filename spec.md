# House Rental Platform

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Full-stack house rental / real estate platform built on ICP with Motoko backend and React frontend
- Homepage with hero search, featured properties, services, testimonials, footer
- Property listing page with filters, sorting, pagination
- Property detail page with image slider, amenities, contact/booking
- Login and signup pages with JWT-style auth (ICP Internet Identity / principal-based)
- Admin dashboard with properties CRUD, bookings management, users list, stats
- Backend: users, properties, bookings data models with full CRUD
- Seed data: 8-10 sample properties, 2 users (admin + tenant)
- Responsive design: mobile, tablet, desktop

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Select no special components (auth handled natively)
2. Generate Motoko backend: users, properties, bookings with all CRUD + query filtering
3. Build React frontend:
   - Shared layout: Navbar (sticky, mobile hamburger), Footer
   - HomePage: Hero with search bar, stats, featured properties grid, services, about, testimonials
   - PropertiesPage: Filter bar, sort, results count, property card grid, pagination
   - PropertyDetailPage: Image slider, details grid, amenities, contact/booking modal, similar properties
   - LoginPage / SignupPage: centered card forms with validation
   - AdminPage: sidebar nav, dashboard stats, properties CRUD modal, bookings table, users table
   - Shared components: PropertyCard, BookingModal, Toast notifications
