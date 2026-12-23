import { pool } from "../../db/index.js";
import type { IEvent } from "./event.type.js";

const createEventIntoDB = async (payload: IEvent,organizerId: number) => {
  const {title,description,category,date,location,total_seats,price,} = payload;

  const result = await pool.query(`
    INSERT INTO events (title,description,category,date,location,total_seats,available_seats,price,organizer_id)
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [title,description,category,date,location,total_seats,price,organizerId]
  );

  return result;
};

//-------------------------------------------
const getAllEventsFromDB = async (search?: string) => {
  let result;

  if (search) {
    result = await pool.query(
      `
      SELECT *
      FROM events
      WHERE title ILIKE $1
      OR description ILIKE $1
      ORDER BY created_at DESC
      `,
      [`%${search}%`]
    );
  } else {
    result = await pool.query(
      `
      SELECT *
      FROM events
      ORDER BY created_at DESC
      `
    );
  }

  return result;
};

// 5

const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query(
    `
    SELECT
      e.*,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1
    `,
    [id]
  );

  return result;
};

///   6
const updateEventIntoDB = async (
  id: number,
  organizerId: number,
  payload: Partial<IEvent>
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find event
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id]
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    const event = eventResult.rows[0];

    // Check ownership
    if (Number(event.organizer_id) !== Number(organizerId)) {
      await client.query("ROLLBACK");
      return { status: "forbidden" };
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ] as const;

    const updates: string[] = [];
    const values: any[] = [];

    // Dynamic update
    for (const field of allowedFields) {
      if (payload[field] !== undefined) {
        values.push(payload[field]);
        updates.push(`${field} = $${values.length}`);
      }
    }

    // Adjust available seats
    if (payload.total_seats !== undefined) {
      const soldResult = await client.query(
        `
        SELECT COALESCE(SUM(tickets_booked), 0) AS sold
        FROM bookings
        WHERE event_id = $1
        AND status = 'confirmed'
        `,
        [id]
      );

      const sold = Number(soldResult.rows[0].sold);

      const availableSeats = payload.total_seats - sold;

      if (availableSeats < 0) {
        await client.query("ROLLBACK");
        return { status: "insufficient_seats" };
      }

      values.push(availableSeats);
      updates.push(`available_seats = $${values.length}`);
    }

    updates.push("updated_at = NOW()");

    values.push(id);

    const result = await client.query(
      `
      UPDATE events
      SET ${updates.join(", ")}
      WHERE id = $${values.length}
      RETURNING *
      `,
      values
    );

    await client.query("COMMIT");

    return {
      status: "success",
      data: result.rows[0],
    };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// 7 
const deleteEventFromDB = async (id: number, organizerId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find event
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id]
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    const event = eventResult.rows[0];

    // Check ownership
    if (Number(event.organizer_id) !== Number(organizerId)) {
      await client.query("ROLLBACK");
      return { status: "forbidden" };
    }

    // Check confirmed bookings
    const bookingResult = await client.query(
      `
      SELECT id
      FROM bookings
      WHERE event_id = $1
      AND status = 'confirmed'
      LIMIT 1
      `,
      [id]
    );

    if (bookingResult.rows.length > 0) {
      await client.query("ROLLBACK");
      return { status: "has_confirmed_bookings" };
    }

    // Delete event
    await client.query(
      `DELETE FROM events WHERE id = $1`,
      [id]
    );

    await client.query("COMMIT");

    return { status: "success" };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
