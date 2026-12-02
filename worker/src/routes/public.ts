import type { Env } from "../types";
import { json } from "../services/http";
import { getLeaderboard } from "../services/leaderboard";
export async function publicRoutes(request: Request, env: Env, path: string, headers: Headers): Promise<Response | null> {
  if (path === "/api/health" && request.method === "GET") return json({ok:true,service:"fpv-competition-api"},200,headers);
  if (path === "/api/participants" && request.method === "GET") {
    const r = await env.DB.prepare("SELECT p.id, p.full_name AS fullName, p.group_name AS groupName, COALESCE(a.attended,0) AS attended FROM participants p LEFT JOIN attendance a ON a.participant_id=p.id ORDER BY p.full_name COLLATE NOCASE").all();
    return json(r.results,200,headers);
  }
  if (path === "/api/questions" && request.method === "GET") {
    const r = await env.DB.prepare("SELECT id, question_text AS text, options_json AS optionsJson FROM questions WHERE active=1 ORDER BY id LIMIT 10").all<{id:number;text:string;optionsJson:string}>();
    return json(r.results.map(q=>({id:q.id,text:q.text,options:JSON.parse(q.optionsJson)})),200,headers);
  }
  if (path === "/api/leaderboard" && request.method === "GET") return json(await getLeaderboard(env),200,headers);
  return null;
}
