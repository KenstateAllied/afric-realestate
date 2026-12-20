import { Request, Response } from "express";
import { timingSafeEqual } from "crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { getJwtSecret } from "../config/auth";
import { AuthRequest } from "../middleware/authMiddleware";

type UserRole = "tenant" | "manager";

const publicUser = (user: User) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  phoneNumber: user.phoneNumber ?? "",
});

const issueToken = (user: User, secret: string): string =>
  jwt.sign(
    { id: user.id, "custom:role": user.role },
    secret,
    { subject: String(user.id), expiresIn: "1h" }
  );

const matchesSecret = (candidate: string, expected: string): boolean => {
  const candidateBuffer = Buffer.from(candidate);
  const expectedBuffer = Buffer.from(expected);
  return (
    candidateBuffer.length === expectedBuffer.length &&
    timingSafeEqual(candidateBuffer, expectedBuffer)
  );
};

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const secret = getJwtSecret();
    const { name, email, password, termsAccepted, managerInviteCode } =
      req.body;
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";
    const normalizedName = typeof name === "string" ? name.trim() : "";
    const requestedRole = req.body.role;
    if (
      requestedRole !== undefined &&
      requestedRole !== "tenant" &&
      requestedRole !== "manager"
    ) {
      res.status(400).json({ error: "Role must be tenant or manager." });
      return;
    }
    const role: UserRole = requestedRole === "manager" ? "manager" : "tenant";

    if (
      !normalizedName ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      res.status(400).json({
        error: "Name, a valid email, and a password of at least 8 characters are required.",
      });
      return;
    }

    if (termsAccepted !== true) {
      res.status(400).json({ error: "You must accept the terms and conditions." });
      return;
    }

    if (role === "manager") {
      const expectedCode = process.env.MANAGER_SIGNUP_CODE;
      if (
        !expectedCode ||
        typeof managerInviteCode !== "string" ||
        !matchesSecret(managerInviteCode, expectedCode)
      ) {
        res.status(403).json({
          error: "Manager registration requires a valid invite code.",
        });
        return;
      }
    }

    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
    });
    if (existingUser) {
      res.status(409).json({ error: "An account with this email already exists." });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      termsAccepted: true,
      role,
    });
    const token = issueToken(user, secret);

    res.status(201).json({ message: "Account created.", token, user: publicUser(user) });
  } catch (error) {
    console.error("Signup failed:", error);
    const configError =
      error instanceof Error && error.message.startsWith("JWT_SECRET");
    res.status(configError ? 503 : 500).json({
      error: configError
        ? error.message
        : "Unable to create account.",
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const secret = getJwtSecret();
    const { email, password } = req.body;
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail || typeof password !== "string") {
      res.status(400).json({ error: "Email and password are required." });
      return;
    }

    const user = await User.findOne({ where: { email: normalizedEmail } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const token = issueToken(user, secret);
    res.json({ message: "Login successful.", token, user: publicUser(user) });
  } catch (error) {
    console.error("Login failed:", error);
    const configError =
      error instanceof Error && error.message.startsWith("JWT_SECRET");
    res.status(configError ? 503 : 500).json({
      error: configError ? error.message : "Unable to log in.",
    });
  }
};

export const getCurrentUser = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ error: "Unauthorized." });
    return;
  }

  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      res.status(404).json({ error: "User not found." });
      return;
    }

    res.json({ user: publicUser(user) });
  } catch (error) {
    console.error("Failed to load authenticated user:", error);
    res.status(500).json({ error: "Unable to load account." });
  }
};
