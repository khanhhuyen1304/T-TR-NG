export type ScreenView =
  | 'home'
  | 'map'
  | 'mission-1'
  | 'mission-2'
  | 'mission-3'
  | 'mission-4'
  | 'mission-5'
  | 'sandbox'
  | 'vault'
  | 'summary'
  | 'teacher';

export type MissionId = 1 | 2 | 3 | 4 | 5;

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  kind?: 'multiple-choice' | 'true-false' | 'visual';
  visualType?: 'iron-filings' | 'like-poles' | 'unlike-poles' | 'field-direction';
}

export interface MissionClue {
  missionId: MissionId;
  codeChar: string;
  title: string;
  hint: string;
  orderNumber: number; // 1..5 in the final secret code
}

export interface MissionConfig {
  id: MissionId;
  title: string;
  shortTitle: string;
  objective: string;
  zoneLabel: string;
  clue: MissionClue;
  questions: QuizQuestion[];
}

export interface GameContentSet {
  id: string;
  name: string;
  updatedAt: string;
  difficulty: 'co-ban' | 'nang-cao';
  finalPassword: string;
  finalPasswordHint: string;
  finalQuestion: QuizQuestion;
  missions: Record<MissionId, MissionConfig>;
}

export interface SortingItem {
  id: string;
  name: string;
  material: string;
  isMagnetic: boolean;
  reason: string;
}

export interface LeaderboardEntry {
  id: string;
  groupName: string;
  className: string;
  score: number;
  totalQuestions: number;
  elapsedSeconds: number;
  completedAt: string;
  difficulty: 'co-ban' | 'nang-cao';
}

export interface GameProgress {
  completedMissions: MissionId[];
  collectedClues: MissionId[];
  /**
   * Maps unique questionId -> boolean (whether first/final correct state was scored).
   * Prevents duplicate scoring when users click repeatedly.
   */
  scoredQuestions: Record<string, boolean>;
  /** Tracks which questionIds have been answered correctly */
  correctQuestions: Record<string, boolean>;
  /** Tracks completed mini-interactions per mission (e.g., sorting, compass target, puzzle) */
  completedTasks: Record<string, boolean>;
  score: number;
  startedAt: number;
  finishedAt: number | null;
  vaultUnlocked: boolean;
  activeGroupName: string;
  unlockedAllByTeacher: boolean;
}
