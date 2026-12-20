import type { Request, Response } from "express";
import { userService } from "../user/user.service.js";


const createUser = async (req: Request, res: Response) => {
  try {
    const result = await userService.createUserIntoDB(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully!",
      data: result.rows[0],
    });
  } catch (error: any) {
   // res.status(500).json({
   //   success: false,
   //   message: error?.message,
     // error: error,
   // });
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

//test code //
const getAllUsers = async (req: Request, res: Response) => {
  console.log("controller from",req.user);
  try {
    const result = await userService.getAllUsersFromDB();
    // console.log(result);
    res.status(200).json({
      success: true,
      message: "Users retrived successfully!",
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};
// test code //


 // }
//};


export const userController = {
  createUser,
  getAllUsers,
};