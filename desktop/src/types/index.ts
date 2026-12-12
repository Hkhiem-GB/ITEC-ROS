export type RegistrationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'WAITLISTED';

/**
 * STRICT REQUIREMENT:
 * ITECROS ONLY STORES AND DISPLAYS fullName AND position.
 * DO NOT ADD studentId OR gameUid TO THIS SCHEMA.
 */
export interface Participant {
  id: string;
  tournamentId: string;
  fullName: string;
  position: string; // Free Fire: 'RUSHER' | 'SNIPER' | 'SUPPORT' | 'BOMBER'. Liên Quân: 'CAESAR' | 'JUNGLE' | 'MID' | 'DRAGON' | 'SUPPORT'
  teamId?: string;
  teamName?: string;
  registrationStatus: RegistrationStatus;
  createdAt: string;
  updatedAt: string;
}

export type TournamentStatus =
  | 'DRAFT'
  | 'REGISTRATION'
  | 'READY'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'ARCHIVED';

export type GameId = 'free_fire' | 'lien_quan';

export type TournamentMode =
  | 'BATTLE_ROYALE' // Free Fire Sinh tồn (Vòng bảng, Chung kết, Bảng xếp hạng Top 1-12 & Kill)
  | 'CLASH_SQUAD'   // Free Fire Tử chiến (Đối kháng 4v4, Vòng bảng, Swiss, Playoffs)
  | 'STANDARD_5V5'; // Liên Quân Mobile (MOBA 5v5, Vòng bảng, Swiss, Playoffs)

export type TournamentFormat = 'TEAM_4' | 'TEAM_5'; // Free Fire strictly TEAM_4; Liên Quân strictly TEAM_5

export type GoogleFormsSyncStatus =
  | 'UNCONFIGURED'
  | 'CONFIGURED'
  | 'DISCONNECTED'
  | 'SYNCING'
  | 'SYNCED'
  | 'FAILED';

export interface Tournament {
  id: string;
  code: string;
  name: string;
  gameId: GameId;
  mode: TournamentMode;
  format: TournamentFormat;
  status: TournamentStatus;
  description?: string;
  startDate?: string;
  endDate?: string;
  targetTeamCount: number; // Số đội dự kiến
  currentTeamCount: number;
  participantCount: number;
  matchCount: number;
  googleFormsUrl?: string;
  googleFormsSyncStatus: GoogleFormsSyncStatus;
  lastSyncedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  participantId: string;
  fullName: string;
  position: string;
}

export interface Team {
  id: string;
  tournamentId: string;
  name: string;
  members: TeamMember[];
  isLocked: boolean;
  seedNumber?: number;
  avatarSeed?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GameRole {
  key: string;
  name: string;
  shortName: string;
  description: string;
  color: string;
  badgeBg: string;
  badgeBorder: string;
}

export interface GameModeDefinition {
  id: TournamentMode;
  name: string;
  shortName: string;
  description: string;
  teamFormat: TournamentFormat;
  teamSize: number;
  supportedStages: string[];
}

export interface GameDefinition {
  id: GameId;
  name: string;
  shortName: string;
  publisher: string;
  accentColor: string;
  themeClass: string;
  imgLogo: string;
  nameLogo: string;
  modes: GameModeDefinition[];
  roles: GameRole[];
}

/* =========================================================
   FREE FIRE — SINH TỒN (BATTLE ROYALE) DATA STRUCTURES
   ========================================================= */

export const FREE_FIRE_PLACEMENT_POINTS: Record<number, number> = {
  1: 12,
  2: 9,
  3: 8,
  4: 7,
  5: 6,
  6: 5,
  7: 4,
  8: 3,
  9: 2,
  10: 1,
  11: 0,
  12: 0,
};

export interface BattleRoyaleTeamMatchResult {
  teamId: string;
  teamName: string;
  placementRank: number; // 1 to 12
  placementPoints: number; // from FREE_FIRE_PLACEMENT_POINTS
  killCount: number; // >= 0
  killPoints: number; // killCount * 1
  totalPoints: number; // placementPoints + killPoints
  isBooyah: boolean; // placementRank === 1
}

export interface BattleRoyaleMatch {
  id: string;
  tournamentId: string;
  matchNumber: number;
  name: string;
  mapId?: string;
  mapName?: string;
  mapInternationalName?: string;
  stage: 'GROUP' | 'FINALS';
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
  scheduledTime?: string;
  teamResults: BattleRoyaleTeamMatchResult[];
  notes?: string;
}

export interface BattleRoyaleStandingRow {
  rank: number;
  teamId: string;
  teamName: string;
  booyahCount: number; // Booyah (Số trận Top 1)
  placementPoints: number; // Điểm hạng tổng
  totalKills: number; // Tổng kill
  killPoints: number; // Điểm kill
  totalPoints: number; // Điểm tổng = Điểm hạng + Điểm kill
  matchesPlayed: number;
}

/* =========================================================
   FREE FIRE — TỬ CHIẾN & LIÊN QUÂN (HEAD-TO-HEAD VERSUS)
   ========================================================= */

export type StageType = 'GROUP' | 'SWISS' | 'PLAYOFF';
export type StageStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export interface TournamentStage {
  id: string;
  tournamentId: string;
  name: string;
  type: StageType;
  order: number;
  status: StageStatus;
  config: {
    groupCount?: number;
    swissRounds?: number;
    bestOf: 1 | 3 | 5;
    hasThirdPlaceMatch?: boolean;
    advancePerGroup?: number;
  };
}

export type MatchStatus =
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'PENDING_CONFIRMATION'
  | 'COMPLETED'
  | 'POSTPONED'
  | 'CANCELLED';

export interface Match {
  id: string;
  tournamentId: string;
  stageId?: string;
  stageName?: string;
  groupName?: string;
  round: number;
  matchNumber: number;
  mapId?: string;
  mapName?: string;
  mapInternationalName?: string;
  teamAId: string;
  teamBId: string;
  teamAName: string;
  teamBName: string;
  scoreA: number;
  scoreB: number;
  bestOf: 1 | 3 | 5;
  status: MatchStatus;
  winnerTeamId?: string;
  scheduledTime?: string;
  updatedBy?: string;
  notes?: string;
}

export interface StandingRow {
  rank: number;
  teamId: string;
  teamName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form?: Array<'W' | 'L' | 'D'>;
}

/* =========================================================
   ARCHIVE & AUDIT
   ========================================================= */

export interface ArchiveRecord {
  id: string;
  tournamentId: string;
  tournamentCode: string;
  tournamentName: string;
  gameId: GameId;
  mode: TournamentMode;
  format: TournamentFormat;
  participantCount: number;
  teamCount: number;
  winnerTeamName?: string;
  completedAt: string;
  archivedAt: string;
  archiveSizeKb: number;
  checksum: string;
  status: 'ARCHIVED' | 'RESTORED';
}

export interface AuditLog {
  id: string;
  action: string;
  targetType: string;
  targetId: string;
  performedBy: string;
  timestamp: string;
  details?: string;
}

export type ActiveTheme = 'core' | 'free_fire' | 'lien_quan';

/* =========================================================
   DESKTOP ELECTRON WINDOW API
   ========================================================= */

export type WindowDisplayMode = 'windowed' | 'maximized' | 'fullscreen';

export interface ItecrosDesktopAPI {
  platform: string;
  isElectron: boolean;
  appVersion: string;
  minimize: () => void;
  maximize: () => void;
  close: () => void;
  isMaximized: () => Promise<boolean>;
  setWindowMode?: (mode: WindowDisplayMode) => void;
  getWindowMode?: () => Promise<WindowDisplayMode>;
}

declare global {
  interface Window {
    itecrosDesktop?: ItecrosDesktopAPI;
  }
}

