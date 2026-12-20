import { Router } from "express";
import { userController } from "./user.controller.js";
import auth from "../../middleware/auth.js";
import { User_Role } from "../../index.js";
//import { userController } from "./user.controller.js";

const router = Router();
router.post("/", userController.createUser);
router.get("/",auth(User_Role.organizer,User_Role.attendee), userController.getAllUsers);

export const userRoute = router;