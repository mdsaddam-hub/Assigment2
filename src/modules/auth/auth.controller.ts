import type { Request, Response } from "express";
import { authService } from "./auth.service.js";
import sendResponse from "../../utils/sendResponse.js";

const createUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.createUserIntoDB(req.body);
   res.status(201).json({
      success: true,
      message: "User registered successfully!",
      data: result.rows[0],
    });
  } catch (error: any) {
    
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Email already registered!",
      });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation failed!",
        error: error.message,
      });
    }
    res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error!",
    });
  }
};

const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.loginUserIntoDB(req.body);

    const { RefreshToken } = result;
    res.cookie("RefreshToken", RefreshToken, {
      secure: true,
      httpOnly: true,
      sameSite: "lax",
      // maxAge:
      path: "/",
      domain: "localhost",
    });
    sendResponse(res, {
      statuscode: 200,
      success: true,
      message: "Login successful!",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const generateToken = async (req: Request, res: Response) => {
  try {
    const result = await authService.generateAccessToken(
      req.cookies.RefreshToken,
    );

    res.status(200).json({
      success: true,
      message: " Access Token generated successfully!",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const authController = {
  loginUser,
  generateToken,
  createUser,
};
