export interface Env {
  DB: D1Database;
  VOLUNTEER_PASSWORD: string;
  JWT_SECRET: string;
  ALLOWED_ORIGIN?: string;
  TOKEN_TTL_SECONDS?: string;
  TEST_DURATION_SECONDS?: string;
}
export interface AuthPayload { role: "volunteer"; exp: number; }
export interface ApiError { error: string; }
