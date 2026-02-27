import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import {
  Property,
  Booking,
  UserProfile,
  DashboardStats,
  BookingStatus,
  PropertyType,
  PropertyStatus,
  UserRole,
} from "../backend.d";

// ─── Properties ────────────────────────────────────────────
export function useAllProperties() {
  const { actor, isFetching } = useActor();
  return useQuery<Property[]>({
    queryKey: ["properties"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProperties();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useFeaturedProperties() {
  const { actor, isFetching } = useActor();
  return useQuery<Property[]>({
    queryKey: ["properties", "featured"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFeaturedProperties();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useProperty(id: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Property | null>({
    queryKey: ["property", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getProperty(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useCreateProperty() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      description: string;
      price: number;
      location: string;
      city: string;
      propertyType: PropertyType;
      status: PropertyStatus;
      bedrooms: bigint;
      bathrooms: bigint;
      area: number;
      yearBuilt: bigint;
      amenities: string[];
      images: string[];
      isFeatured: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createProperty(
        data.title,
        data.description,
        data.price,
        data.location,
        data.city,
        data.propertyType,
        data.status,
        data.bedrooms,
        data.bathrooms,
        data.area,
        data.yearBuilt,
        data.amenities,
        data.images,
        data.isFeatured,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["properties"] });
    },
  });
}

export function useUpdateProperty() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      title: string;
      description: string;
      price: number;
      location: string;
      city: string;
      propertyType: PropertyType;
      status: PropertyStatus;
      bedrooms: bigint;
      bathrooms: bigint;
      area: number;
      yearBuilt: bigint;
      amenities: string[];
      images: string[];
      isFeatured: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateProperty(
        data.id,
        data.title,
        data.description,
        data.price,
        data.location,
        data.city,
        data.propertyType,
        data.status,
        data.bedrooms,
        data.bathrooms,
        data.area,
        data.yearBuilt,
        data.amenities,
        data.images,
        data.isFeatured,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["properties"] });
    },
  });
}

export function useDeleteProperty() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteProperty(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["properties"] });
    },
  });
}

// ─── Bookings ───────────────────────────────────────────────
export function useAllBookings() {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["bookings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBookings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateBooking() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      propertyId: bigint;
      checkIn: string;
      checkOut: string;
      message: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createBooking(data.propertyId, data.checkIn, data.checkOut, data.message);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
}

export function useUpdateBookingStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { id: bigint; status: BookingStatus }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateBookingStatus(data.id, data.status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
}

// ─── Users ──────────────────────────────────────────────────
export function useAllUsers() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile[]>({
    queryKey: ["users"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMe() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["me"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMe();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery<DashboardStats | null>({
    queryKey: ["dashboardStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLogin() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (email: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.login(email);
    },
  });
}

export function useRegister() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (data: {
      fullName: string;
      email: string;
      phone: string;
      role: UserRole;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.register(data.fullName, data.email, data.phone, data.role);
    },
  });
}
