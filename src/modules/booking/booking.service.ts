import { pool } from "../../db/index.js";
import type {CreateBookingPayload,BookingUser,} from "./booking.type.js";

const createBookingIntoDB = async (payload: CreateBookingPayload,user: BookingUser,) => {
  const { event_id, tickets_booked } = payload;

  if (!event_id || !tickets_booked || tickets_booked <= 0) {
    throw new Error("Invalid booking information");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 2. Find event
    const eventResult = await client.query(
      `
      SELECT * FROM events
      WHERE id = $1
      FOR UPDATE
      `,
      [event_id],
    );

    if (eventResult.rowCount === 0) {
      throw new Error("Event not found");
    }

    const event = eventResult.rows[0];

    if (event.organizer_id === user.id) {
      throw new Error("Organizers cannot book their own events");
    }

    // 4. Check event date
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new Error("Event has already passed");
    }

    // 5. Check available seats
    if (event.available_seats < tickets_booked) {
      throw new Error("Sold Out / Insufficient seats");
    }

    // 6. Calculate total price
    const total_price = Number(event.price) * tickets_booked;

    // 7. Update available seats
    await client.query(
      `
      UPDATE events
      SET available_seats = available_seats - $1,
          updated_at = NOW()
      WHERE id = $2
      `,
      [tickets_booked, event_id],
    );

    // 8. Insert booking
    const bookingResult = await client.query(
      `
      INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      `,
      [
        event_id,
        user.id,
        tickets_booked,
        total_price,
        "confirmed",
      ],
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// 9
const getUserBookingsFromDB = async (user: BookingUser) => {
  const result = await pool.query(
    `
    SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at

    FROM bookings b
    JOIN events e ON b.event_id = e.id

    WHERE b.attendee_id = $1

    ORDER BY b.created_at DESC
    `,
    [user.id],
  );

  return result.rows;
};

export const bookingService = {
  createBookingIntoDB,
  getUserBookingsFromDB,
};