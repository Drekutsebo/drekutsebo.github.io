export interface Participant {
  id: number;
  fullName: string;
  groupName: string | null;
  attended: boolean;
  testScore: number | null;
  simulatorGates: number;
  flightGates: number;
  totalScore: number;
}
export interface PublicQuestion {
  id: number;
  text: string;
  options: string[];
}
export interface LeaderboardEntry extends Participant {
  rank: number;
}
