import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Property {
    id: bigint;
    status: PropertyStatus;
    title: string;
    propertyType: PropertyType;
    ownerId: bigint;
    bedrooms: bigint;
    area: number;
    city: string;
    createdAt: bigint;
    description: string;
    amenities: Array<string>;
    isFeatured: boolean;
    bathrooms: bigint;
    price: number;
    location: string;
    yearBuilt: bigint;
    images: Array<string>;
}
export interface Booking {
    id: bigint;
    status: BookingStatus;
    checkIn: string;
    userId: bigint;
    createdAt: bigint;
    propertyId: bigint;
    message: string;
    checkOut: string;
}
export interface DashboardStats {
    totalProperties: bigint;
    totalBookings: bigint;
    totalUsers: bigint;
    totalRevenue: number;
}
export interface UserProfile {
    id: bigint;
    createdAt: bigint;
    role: UserRole;
    fullName: string;
    email: string;
    phone: string;
}
export enum BookingStatus {
    cancelled = "cancelled",
    pending = "pending",
    confirmed = "confirmed"
}
export enum PropertyStatus {
    for_rent = "for_rent",
    for_sale = "for_sale"
}
export enum PropertyType {
    studio = "studio",
    commercial = "commercial",
    house = "house",
    villa = "villa",
    apartment = "apartment"
}
export enum UserRole {
    admin = "admin",
    owner = "owner",
    tenant = "tenant"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    createBooking(propertyId: bigint, checkIn: string, checkOut: string, message: string): Promise<Booking>;
    createProperty(title: string, description: string, price: number, location: string, city: string, propertyType: PropertyType, status: PropertyStatus, bedrooms: bigint, bathrooms: bigint, area: number, yearBuilt: bigint, amenities: Array<string>, images: Array<string>, isFeatured: boolean): Promise<Property>;
    deleteProperty(id: bigint): Promise<void>;
    getAllBookings(): Promise<Array<Booking>>;
    getAllProperties(): Promise<Array<Property>>;
    getAllUsers(): Promise<Array<UserProfile>>;
    getBookingsByProperty(propertyId: bigint): Promise<Array<Booking>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getDashboardStats(): Promise<DashboardStats>;
    getFeaturedProperties(): Promise<Array<Property>>;
    getMe(): Promise<UserProfile | null>;
    getProperty(id: bigint): Promise<Property | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initializeSystem(adminToken: string, userProvidedToken: string): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    login(email: string): Promise<UserProfile | null>;
    register(fullName: string, email: string, phone: string, role: UserRole): Promise<UserProfile>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateBookingStatus(id: bigint, status: BookingStatus): Promise<Booking>;
    updateProperty(id: bigint, title: string, description: string, price: number, location: string, city: string, propertyType: PropertyType, status: PropertyStatus, bedrooms: bigint, bathrooms: bigint, area: number, yearBuilt: bigint, amenities: Array<string>, images: Array<string>, isFeatured: boolean): Promise<Property>;
}
