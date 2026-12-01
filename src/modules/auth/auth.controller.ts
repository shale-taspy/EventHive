import type { Request, Response } from "express";

import { authService } from "./auth.service";
import sendResponse from "../../utils/sendResponse";

// signup control
const signup = async (req: Request, res: Response) => {
  try {
    const account = await authService.registerAccount(req.body);
    sendResponse(
      res, 201, 
      "User registered successfully", 
      account
    );
  } catch (err: any) {
    res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal Server Error",
    });
  }
};

// login control
const login = async (req: Request, res: Response) => {
  try {
    const session = await authService.loginAccount(req.body);
    sendResponse(res, 200, "Login successful", session);
  } catch (err: any) {
    res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal Server Error",
    });
  }
};

export const authController = {
  signup,
  login,
};
