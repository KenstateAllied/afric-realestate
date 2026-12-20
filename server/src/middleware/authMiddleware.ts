import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/auth";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: string;
      };
    }
  }
}

export const authMiddleware = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const [scheme, token] =
      req.headers.authorization?.split(/\s+/, 2) ?? [];

    if (scheme !== "Bearer" || !token) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    let secret: string;
    try {
      secret = getJwtSecret();
    } catch (error) {
      console.error("JWT authentication is not configured:", error);
      res.status(500).json({ message: "Authentication service is not configured" });
      return;
    }

    try {
      const decoded = jwt.verify(token, secret);
      if (typeof decoded === "string" || !decoded.sub) {
        res.status(401).json({ message: "Invalid token" });
        return;
      }

      const userRole = decoded["custom:role"];
      if (typeof userRole !== "string") {
        res.status(403).json({ message: "Invalid user role" });
        return;
      }

      req.user = {
        id: decoded.sub,
        role: userRole,
      };

      const requestedUserIds = [
        req.params.cognitoId,
        req.body?.cognitoId,
        req.body?.managerCognitoId,
        req.body?.tenantCognitoId,
      ].filter((userId) => userId !== undefined && userId !== null);
      if (
        requestedUserIds.some(
          (userId) => typeof userId !== "string" || userId !== decoded.sub
        )
      ) {
        res.status(403).json({ message: "Access denied" });
        return;
      }

      const hasAccess = allowedRoles.includes(userRole.toLowerCase());
      if (!hasAccess) {
        res.status(403).json({ message: "Access Denied" });
        return;
      }
    } catch (err) {
      console.error("Failed to verify token:", err);
      res.status(401).json({ message: "Invalid token" });
      return;
    }

    next();
  };
};
