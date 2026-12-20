import crypto from "crypto";
import { cookies } from "next/headers";
import { ensureDbSchema, getPool, isDbConfigured } from "@/lib/db";

export const SESSION_COOKIE_NAME = "avtoshuk_session";
export type UserRole = "buyer" | "supplier" | "admin";

function normalizeRole(raw: unknown): UserRole {
  if (raw === "admin") return "admin";
  if (raw === "supplier") return "supplier";
  return "buyer";
}

export type SafeUser = {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  phone: string;
  city: string;
  isPro: boolean;
  createdAt: string;
};

type StoredUser = SafeUser & { passwordHash: string };

const memoryUsers = new Map<string, StoredUser>();

function getSecret(): string | null {
  const s = process.env.SUBSCRIPTION_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV !== "production") return "local-dev-only-insecure-secret";
  return null;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(keyHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function signSessionToken(userId: string): string | null {
  const secret = getSecret();
  if (!secret) return null;
  const payload = `${userId}.${Date.now()}`;
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  const secret = getSecret();
  if (!secret || !token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, ts, sig] = parts;
  if (!userId || !ts || !sig) return null;
  const payload = `${userId}.${ts}`;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const ageMs = Date.now() - Number(ts);
  if (!Number.isFinite(ageMs) || ageMs < 0 || ageMs > 1000 * 60 * 60 * 24 * 30) return null;
  return userId;
}

function toSafeUser(u: StoredUser): SafeUser {
  return {
    id: u.id,
    email: u.email,
    role: u.role,
    name: u.name,
    phone: u.phone,
    city: u.city,
    isPro: u.isPro,
    createdAt: u.createdAt,
  };
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const norm = email.trim().toLowerCase();
  if (isDbConfigured()) {
    await ensureDbSchema();
    const res = await getPool().query(
      "SELECT id, email, password_hash, role, name, phone, city, is_pro, created_at FROM users WHERE email = $1 LIMIT 1",
      [norm]
    );
    const r = res.rows[0];
    if (!r) return null;
    return {
      id: r.id,
      email: r.email,
      passwordHash: r.password_hash,
      role: normalizeRole(r.role),
      name: r.name,
      phone: r.phone,
      city: r.city,
      isPro: Boolean(r.is_pro),
      createdAt: new Date(r.created_at).toISOString(),
    };
  }
  for (const u of memoryUsers.values()) {
    if (u.email === norm) return u;
  }
  return null;
}

export async function findUserById(id: string): Promise<SafeUser | null> {
  if (isDbConfigured()) {
    await ensureDbSchema();
    const res = await getPool().query(
      "SELECT id, email, role, name, phone, city, is_pro, created_at FROM users WHERE id = $1 LIMIT 1",
      [id]
    );
    const r = res.rows[0];
    if (!r) return null;
    return {
      id: r.id,
      email: r.email,
      role: normalizeRole(r.role),
      name: r.name,
      phone: r.phone,
      city: r.city,
      isPro: Boolean(r.is_pro),
      createdAt: new Date(r.created_at).toISOString(),
    };
  }
  const u = memoryUsers.get(id);
  return u ? toSafeUser(u) : null;
}

export async function createUser(input: {
  email: string;
  password: string;
  role: UserRole;
  name: string;
  phone: string;
  city: string;
}): Promise<SafeUser> {
  const user: StoredUser = {
    id: `usr-${crypto.randomBytes(6).toString("hex")}`,
    email: input.email.trim().toLowerCase(),
    passwordHash: hashPassword(input.password),
    role: input.role === "supplier" ? "supplier" : "buyer",
    name: input.name.trim().slice(0, 80),
    phone: input.phone.trim().slice(0, 60),
    city: input.city.trim().slice(0, 60) || "Київ",
    isPro: false,
    createdAt: new Date().toISOString(),
  };

  if (isDbConfigured()) {
    await ensureDbSchema();
    await getPool().query(
      `INSERT INTO users (id, email, password_hash, role, name, phone, city, is_pro, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [user.id, user.email, user.passwordHash, user.role, user.name, user.phone, user.city, user.isPro, user.createdAt]
    );
    return toSafeUser(user);
  }

  memoryUsers.set(user.id, user);
  return toSafeUser(user);
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const userId = verifySessionToken(token);
  if (!userId) return null;
  return findUserById(userId);
}
