import { DEFAULT_CONTENT_SET } from '../data/defaultContent';
import {
  GameContentSet,
  GameProgress,
  LeaderboardEntry,
} from '../data/types';

const PROGRESS_KEY = 'magnetic_lab_progress_v1';
const CONTENT_SETS_KEY = 'magnetic_lab_content_sets_v1';
const ACTIVE_SET_KEY = 'magnetic_lab_active_set_id_v1';
const LEADERBOARD_KEY = 'magnetic_lab_leaderboard_v1';

export function createInitialProgress(): GameProgress {
  return {
    completedMissions: [],
    collectedClues: [],
    scoredQuestions: {},
    correctQuestions: {},
    completedTasks: {},
    score: 0,
    startedAt: Date.now(),
    finishedAt: null,
    vaultUnlocked: false,
    activeGroupName: 'Nhóm Nhà Khoa Học Trẻ',
    unlockedAllByTeacher: false,
  };
}

export function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    return {
      ...createInitialProgress(),
      ...parsed,
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: GameProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

export function loadContentSets(): GameContentSet[] {
  try {
    const raw = localStorage.getItem(CONTENT_SETS_KEY);
    if (!raw) return [DEFAULT_CONTENT_SET];
    const parsed = JSON.parse(raw) as GameContentSet[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [DEFAULT_CONTENT_SET];
    return parsed;
  } catch {
    return [DEFAULT_CONTENT_SET];
  }
}

export function saveContentSets(sets: GameContentSet[]): void {
  try {
    localStorage.setItem(CONTENT_SETS_KEY, JSON.stringify(sets));
  } catch {
    // ignore storage errors
  }
}

export function loadActiveSetId(): string {
  try {
    return localStorage.getItem(ACTIVE_SET_KEY) || DEFAULT_CONTENT_SET.id;
  } catch {
    return DEFAULT_CONTENT_SET.id;
  }
}

export function saveActiveSetId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_SET_KEY, id);
  } catch {
    // ignore storage errors
  }
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LeaderboardEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLeaderboard(entries: LeaderboardEntry[]): void {
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage errors
  }
}

/**
 * Normalizes Vietnamese input for forgiving password comparison
 * (ignores spaces, hyphens, casing, and Vietnamese diacritics).
 */
export function normalizePassword(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase();
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}
