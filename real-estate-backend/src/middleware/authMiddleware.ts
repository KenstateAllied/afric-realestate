import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/auth";

export interface AuthRequest extends Request {
  user?: { id: number; role: "tenant" | "manager" };
}

export const authenticateUser = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const [scheme, token] = req.header("Authorization")?.split(/\s+/, 2) ?? [];

  if (scheme !== "Bearer" || !token) {
    res.status(401).json({ error: "Access denied. No token provided." });
    return;
  }

  let secret: string;
  try {
    secret = getJwtSecret();
  } catch (error) {
    console.error("JWT authentication is not configured:", error);
    res.status(500).json({ error: "Authentication service is not configured." });
    return;
  }

  try {
    const decoded = jwt.verify(token, secret);
    if (typeof decoded === "string" || !Number.isInteger(decoded.id)) {
      res.status(401).json({ error: "Invalid token" });
      return;
    }

    const role = decoded["custom:role"];
    if (role !== "tenant" && role !== "manager") {
      res.status(403).json({ error: "Invalid user role" });
      return;
    }

    req.user = { id: decoded.id as number, role };
    next();
  } catch (error) {
    console.error("Authentication token verification failed:", error);
    res.status(401).json({ error: "Invalid token" });
  }
};
