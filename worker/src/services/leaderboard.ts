import type { Env } from "../types";
export async function getLeaderboard(env: Env) {
  const result = await env.DB.prepare(`
    SELECT p.id, p.full_name AS fullName, p.group_name AS groupName,
      COALESCE(a.attended,0) AS attended,
      t.score AS testScore,
      COALESCE(s.simulator_gates,0) AS simulatorGates,
      COALESCE(s.flight_gates,0) AS flightGates,
      (COALESCE(t.score,0)+COALESCE(s.simulator_gates,0)+COALESCE(s.flight_gates,0)) AS totalScore
    FROM participants p
    LEFT JOIN attendance a ON a.participant_id=p.id
    LEFT JOIN test_attempts t ON t.participant_id=p.id AND t.submitted_at IS NOT NULL
    LEFT JOIN scores s ON s.participant_id=p.id
    ORDER BY totalScore DESC, COALESCE(t.score,0) DESC,
      COALESCE(s.flight_gates,0) DESC, p.full_name COLLATE NOCASE ASC
  `).all();
  return result.results;
}
