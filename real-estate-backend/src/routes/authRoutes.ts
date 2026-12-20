import express from "express";
import {
  getCurrentUser,
  login,
  signup,
} from "../controllers/AuthController";
import { authenticateUser } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", authenticateUser, getCurrentUser);

export default router;
