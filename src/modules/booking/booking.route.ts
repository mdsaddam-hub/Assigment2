import { Router } from "express";
import { bookingController } from "./booking.controller.js";
import auth from "../../middleware/auth.js";
import { User_Role } from "../../index.js";

const router = Router();

router.post(  "/",auth(User_Role.organizer,User_Role.attendee),bookingController.createBooking,);
router.get("/",auth(User_Role.attendee, User_Role.organizer),bookingController.getUserBookings,);
router.patch("/:id/cancel",auth(User_Role.attendee, User_Role.organizer),bookingController.cancelBooking,);


export const bookingRoute = router;