import { Router } from "express";
import { authController } from "./auth.controller.js";

const router = Router();
// /api/v1/auth/login

router.post("/", authController.createUser);
router.get("/login",authController.loginUser)
router.get("/refresh-token",authController.generateToken)

export const authRoute = router;