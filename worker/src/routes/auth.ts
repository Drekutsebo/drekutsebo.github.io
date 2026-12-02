import type { Env } from "../types";
import { body, fail, json } from "../services/http";
import { createToken, isVolunteer } from "../middleware/auth";
export async function authRoutes(request: Request, env: Env, path: string, headers: Headers): Promise<Response | null> {
  if (path === "/api/auth/login" && request.method === "POST") {
    const data = await body<{password?:string}>(request);
    if (!env.VOLUNTEER_PASSWORD || data.password !== env.VOLUNTEER_PASSWORD) return fail("Неверный пароль",401,headers);
    return json({token:await createToken(env)},200,headers);
  }
  if (path === "/api/auth/me" && request.method === "GET") {
    return isVolunteer(request,env) ? json({authenticated:true},200,headers) : fail("Требуется вход волонтёра",401,headers);
  }
  return null;
}
