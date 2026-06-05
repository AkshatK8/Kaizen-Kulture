export type BookingKind = "individual" | "business";

export interface Booking {
  id: string;
  createdAt: string;
  kind: BookingKind;
  date: string;
  name: string;
  phone: string;
  service: string;
  businessName?: string;
  email?: string;
  budget?: string;
  projectDetails?: string;
  preferredTiming?: string;
  location?: string;
  vehicleNotes?: string;
  extraNotes?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
