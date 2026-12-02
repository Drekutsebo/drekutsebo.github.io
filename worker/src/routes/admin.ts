import type { Env } from "../types";
import { body, fail, json } from "../services/http";
import { isVolunteer } from "../middleware/auth";
export async function adminRoutes(request: Request, env: Env, path: string, headers: Headers): Promise<Response | null> {
  if (!path.startsWith("/api/admin/") && !["/api/attendance","/api/scores/simulator","/api/scores/flights"].includes(path)) return null;
  if (!await isVolunteer(request,env)) return fail("Требуется вход волонтёра",401,headers);

  if (path === "/api/admin/participants" && request.method === "POST") {
    const data = await body<{fullName?:string;groupName?:string}>(request);
    const fullName = String(data.fullName || "").trim().replace(/\s+/g," ");
    const groupName = String(data.groupName || "").trim().replace(/\s+/g," ");
    if (!fullName || fullName.length > 160) return fail("Укажите ФИО длиной не более 160 символов",400,headers);
    if (groupName.length > 80) return fail("Название группы не должно превышать 80 символов",400,headers);
    const existing = await env.DB.prepare("SELECT id FROM participants WHERE full_name = ? COLLATE NOCASE").bind(fullName).first();
    if (existing) return fail("Участник с таким ФИО уже существует",409,headers);
    const result = await env.DB.prepare("INSERT INTO participants(full_name,group_name) VALUES(?,?)")
      .bind(fullName,groupName || null).run();
    return json({id:result.meta.last_row_id,fullName,groupName:groupName || null},201,headers);
  }

  const participantMatch = path.match(/^\/api\/admin\/participants\/(\d+)$/);
  if (participantMatch && request.method === "PUT") {
    const id = Number(participantMatch[1]);
    const data = await body<{fullName?:string;groupName?:string}>(request);
    const fullName = String(data.fullName || "").trim().replace(/\s+/g," ");
    const groupName = String(data.groupName || "").trim().replace(/\s+/g," ");
    if (!fullName || fullName.length > 160) return fail("Укажите ФИО длиной не более 160 символов",400,headers);
    if (groupName.length > 80) return fail("Название группы не должно превышать 80 символов",400,headers);
    const existing = await env.DB.prepare("SELECT id FROM participants WHERE full_name = ? COLLATE NOCASE AND id != ?")
      .bind(fullName,id).first();
    if (existing) return fail("Другой участник с таким ФИО уже существует",409,headers);
    const result = await env.DB.prepare("UPDATE participants SET full_name = ?, group_name = ? WHERE id = ?")
      .bind(fullName,groupName || null,id).run();
    if (!result.meta.changes) return fail("Участник не найден",404,headers);
    return json({ok:true},200,headers);
  }

  if (path === "/api/admin/participants/import" && request.method === "POST") {
    const data = await body<{participants?:{fullName:string;groupName?:string}[]}>(request);
    if (!Array.isArray(data.participants) || data.participants.length > 2000) return fail("Некорректный список участников",400,headers);
    const statements = [];
    for (const p of data.participants) {
      const fullName = String(p.fullName || "").trim();
      if (!fullName || fullName.length > 160) continue;
      statements.push(env.DB.prepare(`INSERT INTO participants(full_name,group_name) VALUES(?,?)
        ON CONFLICT(full_name) DO UPDATE SET group_name=excluded.group_name`)
        .bind(fullName, String(p.groupName || "").trim() || null));
    }
    if (statements.length) await env.DB.batch(statements);
    return json({imported:statements.length},200,headers);
  }
  if (path === "/api/attendance" && request.method === "POST") {
    const d = await body<{participantId:number;attended:boolean}>(request);
    if (!Number.isInteger(d.participantId) || typeof d.attended !== "boolean") return fail("Некорректные данные",400,headers);
    await env.DB.prepare(`INSERT INTO attendance(participant_id,attended) VALUES(?,?)
      ON CONFLICT(participant_id) DO UPDATE SET attended=excluded.attended,updated_at=datetime('now')`)
      .bind(d.participantId,d.attended?1:0).run();
    return json({ok:true},200,headers);
  }
  if (path === "/api/scores/simulator" || path === "/api/scores/flights") {
    const d = await body<{participantId:number;gates:number}>(request);
    if (!Number.isInteger(d.participantId) || !Number.isInteger(d.gates) || d.gates < 0 || d.gates > 10000) return fail("Количество ворот должно быть целым числом от 0 до 10000",400,headers);
    const column = path.endsWith("simulator") ? "simulator_gates" : "flight_gates";
    await env.DB.prepare(`INSERT INTO scores(participant_id,${column}) VALUES(?,?)
      ON CONFLICT(participant_id) DO UPDATE SET ${column}=excluded.${column},updated_at=datetime('now')`)
      .bind(d.participantId,d.gates).run();
    return json({ok:true},200,headers);
  }
  return null;
}
