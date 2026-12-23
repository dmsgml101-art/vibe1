export type GamePhase = 'LOBBY' | 'PLAYING' | 'TIME_OVER' | 'ESCAPED';

export type TimerMode = 'COUNTDOWN' | 'STOPWATCH';

export type RoomId = 1 | 2 | 3 | 4 | 5;

export interface RoomDefinition {
  id: RoomId;
  code: string;
  title: string;
  shortTitle: string;
  topic: string;
  standardCode: string;
  standardText: string;
  image: string;
  imageAlt: string;
  storyBrief: string;
  missionSummary: string;
  hint: string;
  conceptTitle: string;
  conceptSummary: string;
  teacherAnswer: string;
  teacherExplanation: string[];
}

export interface GameSession {
  phase: GamePhase;
  teamName: string;
  members: string[];
  timerMode: TimerMode;
  durationMinutes: number;
  elapsedSeconds: number;
  isPaused: boolean;
  isOvertime: boolean;
  currentRoom: RoomId;
  unlockedRooms: RoomId[];
  hintsRemaining: number;
  revealedHintRooms: RoomId[];
  roomAttempts: Record<RoomId, number>;
  startedAtIso: string | null;
  completedAtIso: string | null;
  certificateId: string | null;
  soundEnabled: boolean;
}

export interface CertificatePayload {
  teamName: string;
  members: string[];
  elapsedSeconds: number;
  remainingSeconds: number | null;
  timerMode: TimerMode;
  durationMinutes: number;
  isOvertime: boolean;
  hintsUsed: number;
  totalHints: number;
  totalAttempts: number;
  completedDateLabel: string;
  certificateId: string;
}
