# ITECROS — Data Schema Specification v2.0

**Mục đích:** Định nghĩa toàn bộ cấu trúc dữ liệu, Interfaces và Types tầng Frontend phục vụ hiển thị UI và Mock Services. Chuẩn bị sẵn sàng cho việc kết nối API/Database sau này.

---

## 1. Nguyên tắc cốt lõi về bảo vệ dữ liệu tuyển thủ

> [!IMPORTANT]
> **Quy định bất khả xâm phạm:**
> Tuyển thủ trong hệ thống ITECROS **chỉ bao gồm 2 trường:** `fullName` (Họ và tên) và `position` (Vị trí thi đấu).
> Tuyệt đối không thêm `studentId` (Mã số sinh viên) hoặc `gameUid` vào bất kỳ model, giao diện hoặc bảng hiển thị nào.

---

## 2. Hệ thống Interfaces & Types chính

```typescript
// ==========================================
// 1. Tuyển thủ (Participant)
// ==========================================
export type RegistrationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'WAITLISTED';

export interface Participant {
  id: string;
  tournamentId: string;
  fullName: string;
  position: string; // FF: 'RUSHER' | 'SNIPER' | 'SUPPORT' | 'BOMBER'; LQ: 'CAESAR' | 'JUNGLE' | 'MID' | 'DRAGON' | 'SUPPORT'
  teamId?: string;
  teamName?: string;
  registrationStatus: RegistrationStatus;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// 2. Giải đấu (Tournament)
// ==========================================
export type TournamentStatus =
  | 'DRAFT'
  | 'REGISTRATION'
  | 'READY'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'ARCHIVED';

export type GameId = 'free_fire' | 'lien_quan';

export type TournamentMode =
  | 'BATTLE_ROYALE' // Free Fire Sinh tồn (Vòng bảng, Chung kết, Bảng xếp hạng Top 1-12)
  | 'CLASH_SQUAD'   // Free Fire Tử chiến (Đối kháng 4v4, Vòng bảng, Swiss, Playoffs)
  | 'STANDARD_5V5'; // Liên Quân Mobile (5v5 MOBA, Vòng bảng, Swiss, Playoffs)

export type TournamentFormat = 'TEAM_4' | 'TEAM_5';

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
  targetTeamCount: number;
  currentTeamCount: number;
  participantCount: number;
  matchCount: number;
  googleFormsUrl?: string;
  googleFormsSyncStatus: GoogleFormsSyncStatus;
  lastSyncedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// 3. Đội tuyển (Team)
// ==========================================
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

// ==========================================
// 4. Free Fire Sinh tồn (Battle Royale)
// ==========================================
export const FREE_FIRE_PLACEMENT_POINTS: Record<number, number> = {
  1: 12, // Booyah!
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
  booyahCount: number;
  placementPoints: number;
  totalKills: number;
  killPoints: number;
  totalPoints: number;
  matchesPlayed: number;
}

// ==========================================
// 5. Đối đầu trực diện (Versus Match)
// ==========================================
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

// ==========================================
// 6. Lưu trữ giải đấu (Archive Record)
// ==========================================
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
```
