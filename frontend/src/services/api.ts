import type { Participant, Question, TestSession } from "../types";
const BASE = (import.meta.env.VITE_API_URL || "http://localhost:8787").replace(/\/$/,"");
let token = localStorage.getItem("fpv_token") || "";
async function request<T>(path:string, init:RequestInit={}):Promise<T>{
  const headers = new Headers(init.headers);
  headers.set("Content-Type","application/json");
  if(token) headers.set("Authorization",`Bearer ${token}`);
  const res = await fetch(`${BASE}${path}`,{...init,headers});
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error || `Ошибка API: ${res.status}`);
  return data as T;
}
export const api = {
  async login(password:string){const r=await request<{token:string}>("/api/auth/login",{method:"POST",body:JSON.stringify({password})});token=r.token;localStorage.setItem("fpv_token",token);return true;},
  logout(){token="";localStorage.removeItem("fpv_token");},
  async me(){return request<{authenticated:boolean}>("/api/auth/me");},
  participants(){return request<Participant[]>("/api/participants");},
  leaderboard(){return request<Participant[]>("/api/leaderboard");},
  questions(){return request<Question[]>("/api/questions");},
  attendance(participantId:number,attended:boolean){return request("/api/attendance",{method:"POST",body:JSON.stringify({participantId,attended})});},
  score(path:"simulator"|"flights",participantId:number,gates:number){return request(`/api/scores/${path}`,{method:"POST",body:JSON.stringify({participantId,gates})});},
  createParticipant(fullName:string,groupName:string){return request<{id:number;fullName:string;groupName:string|null}>("/api/admin/participants",{method:"POST",body:JSON.stringify({fullName,groupName})});},
  updateParticipant(id:number,fullName:string,groupName:string){return request<{ok:boolean}>(`/api/admin/participants/${id}`,{method:"PUT",body:JSON.stringify({fullName,groupName})});},
  importParticipants(participants:{fullName:string;groupName?:string}[]){return request<{imported:number}>("/api/admin/participants/import",{method:"POST",body:JSON.stringify({participants})});},
  startTest(participantId:number){return request<TestSession>("/api/tests/start",{method:"POST",body:JSON.stringify({participantId})});},
  submitTest(sessionId:string,answers:Record<string,number>){return request<{score:number;total:number;timedOut:boolean}>("/api/tests/submit",{method:"POST",body:JSON.stringify({sessionId,answers})});}
};
