import { Router } from "express";
import { eventController } from "./event.controller.js";
import auth from "../../middleware/auth.js";
import { User_Role } from "../../index.js";

const router = Router();


router.post("/",auth(User_Role.organizer),eventController.createEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);
//router.get("/:id", eventController.getSingleEvent);
router.patch("/:id",auth(User_Role.organizer),eventController.updateEvent);
router.delete("/:id",auth("organizer"),eventController.deleteEvent);

export const eventRoute = router;


