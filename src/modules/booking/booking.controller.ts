import type { Request, Response } from "express";
import { bookingService } from "./booking.service.js";
import sendResponse from "../../utils/sendResponse.js";

const createBooking = async (req: Request, res: Response) => {
  try {


    if (!req.user) {
  return res.status(401).json({
    success: false,
    message: "Unauthorized!",
  });
}

    const result = await bookingService.createBookingIntoDB( req.body,
         {
    id: Number(req.user.id),
    role: req.user.role as "attendee" | "organizer",
      }
    );

    sendResponse(res, {
      statuscode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error?.statusCode || 500).json({
      success: false,
      message: error?.message || "Something went wrong",
      error: error,
    });
  }
};

const getUserBookings = async (req: Request, res: Response) => {
  try {
        if (!req.user) {
  return res.status(401).json({
    success: false,
    message: "Unauthorized!",
  });
}
    const result = await bookingService.getUserBookingsFromDB(
      {
     id: Number(req.user.id),
    role: req.user.role as "attendee" | "organizer",
      }
    );

    sendResponse(res, {
      statuscode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error?.statusCode || 500).json({
      success: false,
      message: error?.message || "Something went wrong",
      error: error,
    });
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized!",
      });
    }

    const result = await bookingService.cancelBookingFromDB(
      Number(req.params.id),
      {
        id: Number(req.user.id),
        role: req.user.role as "attendee" | "organizer",
      },
    );

    sendResponse(res, {
      statuscode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });

  } catch (error: any) {
    res.status(error?.statusCode || 500).json({
      success: false,
      message: error?.message || "Something went wrong",
      error: error,
    });
  }
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
  };