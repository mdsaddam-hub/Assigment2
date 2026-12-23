export type CreateBookingPayload = {
  event_id      : number;
  tickets_booked: number;
};

export type BookingUser = {
  id: number;
  role: "attendee" | "organizer";
};

export type Booking = {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  updated_at: Date;
};