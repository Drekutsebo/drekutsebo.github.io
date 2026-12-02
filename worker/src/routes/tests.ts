import type { Env } from "../types";
import { body, fail, json } from "../services/http";

function randomId(): string { return crypto.randomUUID(); }
export async function testRoutes(request: Request, env: Env, path: string, headers: Headers): Promise<Response | null> {
  if (path === "/api/tests/start" && request.method === "POST") {
    const d = await body<{participantId:number}>(request);
    if (!Number.isInteger(d.participantId)) return fail("Выберите участника",400,headers);
    const participant = await env.DB.prepare("SELECT id FROM participants WHERE id=?").bind(d.participantId).first();
    if (!participant) return fail("Участник не найден",404,headers);
    const existing = await env.DB.prepare("SELECT id, submitted_at FROM test_attempts WHERE participant_id=?").bind(d.participantId).first<{id:string;submitted_at:number|null}>();
    if (existing) return fail(existing.submitted_at ? "Попытка уже использована" : "Тест уже начат. Повторный запуск запрещён.",409,headers);
    const duration = Number(env.TEST_DURATION_SECONDS || 300);
    const now = Math.floor(Date.now()/1000), id = randomId();
    await env.DB.prepare("INSERT INTO test_attempts(id,participant_id,started_at,expires_at) VALUES(?,?,?,?)")
      .bind(id,d.participantId,now,now+duration).run();
    const qs = await env.DB.prepare("SELECT id,question_text AS text,options_json AS optionsJson FROM questions WHERE active=1 ORDER BY id LIMIT 10")
      .all<{id:number;text:string;optionsJson:string}>();
    return json({sessionId:id,expiresAt:now+duration,questions:qs.results.map(q=>({id:q.id,text:q.text,options:JSON.parse(q.optionsJson)}))},200,headers);
  }
  if (path === "/api/tests/submit" && request.method === "POST") {
    const d = await body<{sessionId:string;answers:Record<string,number>}>(request);
    if (!d.sessionId || !d.answers || typeof d.answers !== "object") return fail("Некорректный ответ",400,headers);
    const attempt = await env.DB.prepare("SELECT id,participant_id,expires_at,submitted_at FROM test_attempts WHERE id=?").bind(d.sessionId).first<{id:string;participant_id:number;expires_at:number;submitted_at:number|null}>();
    if (!attempt) return fail("Сессия теста не найдена",404,headers);
    if (attempt.submitted_at) return fail("Ответ уже отправлен",409,headers);
    const questions = await env.DB.prepare("SELECT id,correct_option FROM questions WHERE active=1 ORDER BY id LIMIT 10").all<{id:number;correct_option:number}>();
    const now = Math.floor(Date.now()/1000);
    const timedOut = now > attempt.expires_at;
    let score = 0;
    const inserts = [];
    for (const q of questions.results) {
      const selected = Number.isInteger(d.answers[String(q.id)]) ? d.answers[String(q.id)] : -1;
      if (!timedOut && selected === q.correct_option) score++;
      if (selected >= -1 && selected <= 100) inserts.push(env.DB.prepare("INSERT INTO test_answers(attempt_id,question_id,selected_option) VALUES(?,?,?)").bind(attempt.id,q.id,selected));
    }
    if (inserts.length) await env.DB.batch(inserts);
    await env.DB.prepare("UPDATE test_attempts SET submitted_at=?,score=? WHERE id=? AND submitted_at IS NULL").bind(now,score,attempt.id).run();
    return json({score,total:questions.results.length,timedOut},200,headers);
  }
  return null;
}
