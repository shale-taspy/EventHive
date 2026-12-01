import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../../config";
import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import type { Ilogin, Isignup } from "./auth.interface";

// register Account
const registerAccount = async (input: Isignup) => {
  const { name, email, password, role = "attendee" } = input ?? {}

  if (!name || typeof name !== "string" || !name.trim()) {
    throw new AppError(400, "Name is required")
  }
  if (
    !email ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw new AppError(400, "Valid email is required");
  }
  if (!password || typeof password !== "string" || password.length < 6) {
    throw new AppError(400, "Password must be at least 6 characters")
  }
  if (role !== "attendee" && role !== "organizer") {
    throw new AppError(400, "Role must be attendee or organizer")
  }

  const normalizedEmail = email.trim().toLowerCase()

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [normalizedEmail],
  );
  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already registered")
  }

  const hashedPass = await bcrypt.hash(password, 10);

  const created = await pool.query(
    `INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email, role, created_at, updated_at`,
    [name.trim(), normalizedEmail, hashedPass, role],
  );

  return created.rows[0];
};

// login logic

const loginAccount = async (input: Ilogin) => {
  const { email, password } = input ?? {};

  if (
    !email ||
    typeof email !== "string" ||
    !password ||
    typeof password !== "string"
  ) {
    throw new AppError(400, "Email and password are required")
  }

  const normalizedEmail = email.trim().toLowerCase();

  const record = await pool.query(
    "SELECT id, name, email, password, role FROM users WHERE email = $1",
    [normalizedEmail],
  );
  if (record.rows.length === 0) {
    throw new AppError(401, "Invalid email or password")
  }

  const account = record.rows[0];
  const isMatched = await bcrypt.compare(password, account.password)

  if (!isMatched) {
    throw new AppError(401, "Invalid email or password")
  }

  const token = jwt.sign(
    { id: account.id, role: account.role },
    config.jwt_secret,
    { expiresIn: config.jwt_expiers_in } as any,
  );

  return {
    token,
    user: {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
    },
  };
};

export const authService = {
  registerAccount,
  loginAccount,
};
