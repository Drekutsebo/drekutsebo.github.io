import type { Env, AuthPayload } from "../types";

const enc = new TextEncoder();
function b64url(bytes: Uint8Array): string {
  let s = ""; for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function fromB64url(s: string): Uint8Array {
  const b = s.replace(/-/g,"+").replace(/_/g,"/");
  const raw = atob(b + "=".repeat((4-b.length%4)%4));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
async function sign(data: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data))));
}
export async function createToken(env: Env): Promise<string> {
  const payload: AuthPayload = { role:"volunteer", exp: Math.floor(Date.now()/1000) + Number(env.TOKEN_TTL_SECONDS || 43200) };
  const body = b64url(enc.encode(JSON.stringify(payload)));
  return `${body}.${await sign(body, env.JWT_SECRET)}`;
}
export async function isVolunteer(request: Request, env: Env): Promise<boolean> {
  const header = request.headers.get("Authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra) return false;
  try {
    const expected = await sign(body, env.JWT_SECRET);
    if (expected.length !== signature.length) return false;
    const a = enc.encode(expected), b = enc.encode(signature);
    let diff = 0; for (let i=0;i<a.length;i++) diff |= a[i] ^ b[i];
    if (diff !== 0) return false;
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(body))) as AuthPayload;
    return payload.role === "volunteer" && payload.exp > Math.floor(Date.now()/1000);
  } catch { return false; }
}
