
// Fix: Corrected import path for constants.
import { VIEWS } from "./constants.ts";

export interface AnalysisResult {
  signal: 'CALL' | 'PUT';
  confidence: number;
  reasoning:string;
}

export interface FutureSignal {
  time: string; // This is now an absolute time string, e.g., "10:21"
  direction: 'CALL' | 'PUT';
  confidence: number;
  expiry: string;
  reasoning: string;
}

export type View = typeof VIEWS[keyof typeof VIEWS];