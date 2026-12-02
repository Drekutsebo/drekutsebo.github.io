import type { Env } from "../types";
export function corsHeaders(request: Request, env: Env): Headers {
  const origin = request.headers.get("Origin") || "";
  const configured = env.ALLOWED_ORIGIN || "http://localhost:5173";
  const allowed = origin === configured || origin === "http://localhost:5173" ||
    /^https:\/\/[a-z0-9-]+\.github\.io$/i.test(origin);
  const h = new Headers({
    "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
    "Access-Control-Allow-Headers":"Content-Type,Authorization",
    "Access-Control-Max-Age":"86400",
    "Vary":"Origin"
  });
  if (allowed && origin) h.set("Access-Control-Allow-Origin", origin);
  return h;
}
export function json(data: unknown, status=200, headers?: Headers): Response {
  const h = new Headers(headers);
  h.set("Content-Type","application/json; charset=utf-8");
  h.set("Cache-Control","no-store");
  return new Response(JSON.stringify(data), {status, headers:h});
}
export async function body<T>(request: Request): Promise<T> {
  return await request.json() as T;
}
export function fail(message: string, status=400, headers?: Headers): Response {
  return json({error:message}, status, headers);
}
