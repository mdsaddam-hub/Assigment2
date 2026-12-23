import { Router } from "express";
import { bookingController } from "./booking.controller.js";
import auth from "../../middleware/auth.js";

const router = Router();

// POST /api/v1/bookings
router.post(  "/",auth("attendee", "organizer"),bookingController.createBooking,);
router.get("/",auth("attendee", "organizer"),bookingController.getUserBookings,);


export const bookingRoute = router;