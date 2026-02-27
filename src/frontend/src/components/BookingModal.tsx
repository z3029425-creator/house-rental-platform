import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Loader2, CalendarDays, MessageSquare } from "lucide-react";
import { useCreateBooking } from "../hooks/useQueries";
import { Property } from "../backend.d";

interface BookingModalProps {
  property: Property | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onRequireLogin: () => void;
  isLoggedIn: boolean;
}

export function BookingModal({
  property,
  open,
  onClose,
  onSuccess,
  onRequireLogin,
  isLoggedIn,
}: BookingModalProps) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [message, setMessage] = useState("");
  const createBooking = useCreateBooking();

  const today = new Date().toISOString().split("T")[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoggedIn) {
      onRequireLogin();
      return;
    }
    if (!property) return;
    try {
      await createBooking.mutateAsync({
        propertyId: property.id,
        checkIn,
        checkOut,
        message,
      });
      setCheckIn("");
      setCheckOut("");
      setMessage("");
      onSuccess();
    } catch {
      // error handled by parent
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Book Property</DialogTitle>
          {property && (
            <p className="text-sm text-muted-foreground line-clamp-1 mt-1">{property.title}</p>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="checkIn" className="flex items-center gap-1.5 text-sm">
                <CalendarDays className="h-3.5 w-3.5" />
                Check-In
              </Label>
              <Input
                id="checkIn"
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                min={today}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="checkOut" className="flex items-center gap-1.5 text-sm">
                <CalendarDays className="h-3.5 w-3.5" />
                Check-Out
              </Label>
              <Input
                id="checkOut"
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                min={checkIn || today}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="message" className="flex items-center gap-1.5 text-sm">
              <MessageSquare className="h-3.5 w-3.5" />
              Message (optional)
            </Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about your stay or any special requirements..."
              rows={3}
            />
          </div>

          {property && (
            <div className="rounded-lg bg-muted p-3 text-sm">
              <p className="font-medium text-foreground">
                Price:{" "}
                <span className="text-primary">
                  ${property.price.toLocaleString()}
                  {property.status === "for_rent" ? "/mo" : ""}
                </span>
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onClose}
              disabled={createBooking.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-secondary text-secondary-foreground hover:opacity-90"
              disabled={createBooking.isPending}
            >
              {createBooking.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Booking...
                </>
              ) : (
                "Book Now"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
