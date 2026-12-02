export interface Participant { id:number; fullName:string; groupName:string|null; attended?:number; testScore:number|null; simulatorGates:number; flightGates:number; totalScore:number; }
export interface Question { id:number; text:string; options:string[]; }
export interface TestSession { sessionId:string; expiresAt:number; questions:Question[]; }
