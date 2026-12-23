import type { Request, Response } from "express";
import { eventService } from "./event.service.js";

const createEvent = async (req: Request, res: Response) => {
  try {
    const {title,description,category,date,location,total_seats,price,} = req.body;

    // Basic validation
    if (
      typeof total_seats !== "number" ||
      !Number.isInteger(total_seats) ||
      total_seats <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Total seats must be a positive integer!",
      });
    }

    if (
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number!",
      });
    }

    if (Number.isNaN(Date.parse(date))) {
      return res.status(400).json({
        success: false,
        message: "Invalid event date!",
      });
    }

    // Organizer ID from JWT
    const organizerId = req.user!.id;

    const result = await eventService.createEventIntoDB(
      req.body,
      organizerId
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error!",
    });
  }
};


//---------------------------------------

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const search = req.query.search;

    if (search !== undefined && typeof search !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search must be a string!",
      });
    }

    const result = await eventService.getAllEventsFromDB(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result.rows,
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error!",
    });
  }
};
///

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    // Invalid ID validation
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID!",
      });
    }

    const result = await eventService.getSingleEventFromDB(id);

    // Event not found
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result.rows[0],
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error!",
    });
  }
};

// 6
const updateEvent = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID!",
      });
    }

    const payload = req.body;

    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ];

    if (
      !payload ||
      typeof payload !== "object" ||
      Array.isArray(payload) ||
      Object.keys(payload).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Request body cannot be empty!",
      });
    }

    const invalidFields = Object.keys(payload).filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid fields: ${invalidFields.join(", ")}`,
      });
    }

    // Validate string fields
    const stringFields = [
      "title",
      "description",
      "category",
      "location",
    ];

    for (const field of stringFields) {
      if (
        payload[field] !== undefined &&
        (typeof payload[field] !== "string" ||
          !payload[field].trim())
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a non-empty string!`,
        });
      }
    }

    // Validate date
    if (
      payload.date !== undefined &&
      (typeof payload.date !== "string" ||
        Number.isNaN(Date.parse(payload.date)))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid event date!",
      });
    }

    // Validate total seats
    if (
      payload.total_seats !== undefined &&
      (!Number.isInteger(payload.total_seats) ||
        payload.total_seats <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Total seats must be a positive integer!",
      });
    }

    // Validate price
    if (
      payload.price !== undefined &&
      (typeof payload.price !== "number" ||
        !Number.isFinite(payload.price) ||
        payload.price < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number!",
      });
    }

    const organizerId = req.user!.id;

    const result = await eventService.updateEventIntoDB(
      id,
      organizerId,
      payload
    );

    if (result.status === "not_found") {
      return res.status(404).json({
        success: false,
        message: "Event not found!",
      });
    }

    if (result.status === "forbidden") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this event!",
      });
    }

    if (result.status === "insufficient_seats") {
      return res.status(400).json({
        success: false,
        message: "Total seats cannot be less than tickets already sold!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result.data,
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error!",
    });
  }
};


// 7

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    // Validate ID
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID!",
      });
    }

    const organizerId = req.user!.id;

    const result = await eventService.deleteEventFromDB(
      id,
      organizerId
    );

    if (result.status === "not_found") {
      return res.status(404).json({
        success: false,
        message: "Event not found!",
      });
    }

    if (result.status === "forbidden") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this event!",
      });
    }

    if (result.status === "has_confirmed_bookings") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete event with confirmed bookings!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error!",
    });
  }
};


export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};

