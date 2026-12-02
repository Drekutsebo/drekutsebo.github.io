import type { Env } from "./types";
import { corsHeaders, fail } from "./services/http";
import { authRoutes } from "./routes/auth";
import { publicRoutes } from "./routes/public";
import { adminRoutes } from "./routes/admin";
import { testRoutes } from "./routes/tests";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const headers = corsHeaders(request,env);
    if (request.method === "OPTIONS") return new Response(null,{status:204,headers});
    try {
      const path = url.pathname;
      const response =
        await authRoutes(request,env,path,headers) ??
        await publicRoutes(request,env,path,headers) ??
        await testRoutes(request,env,path,headers) ??
        await adminRoutes(request,env,path,headers);
      return response ?? fail("Маршрут не найден",404,headers);
    } catch (error) {
      console.error("API error",error);
      return fail("Внутренняя ошибка сервера",500,headers);
    }
  }
};
