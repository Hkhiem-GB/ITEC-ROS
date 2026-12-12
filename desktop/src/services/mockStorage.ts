import {
  Tournament,
  Participant,
  Team,
  BattleRoyaleMatch,
  Match,
  ArchiveRecord,
  AuditLog,
} from '@/types';
import {
  INITIAL_TOURNAMENTS,
  INITIAL_PARTICIPANTS,
  INITIAL_TEAMS,
  INITIAL_BR_MATCHES,
  INITIAL_VERSUS_MATCHES,
  INITIAL_ARCHIVES,
  INITIAL_AUDIT_LOGS,
} from '@/mocks/mockData';

const KEYS = {
  TOURNAMENTS: 'itecros_v2_tournaments',
  PARTICIPANTS: 'itecros_v2_participants',
  TEAMS: 'itecros_v2_teams',
  BR_MATCHES: 'itecros_v2_br_matches',
  VERSUS_MATCHES: 'itecros_v2_versus_matches',
  ARCHIVES: 'itecros_v2_archives',
  AUDIT_LOGS: 'itecros_v2_audit_logs',
};

class MockStorage {
  private get<T>(key: string, initialData: T): T {
    try {
      const item = localStorage.getItem(key);
      if (!item) {
        localStorage.setItem(key, JSON.stringify(initialData));
        return initialData;
      }
      return JSON.parse(item) as T;
    } catch {
      return initialData;
    }
  }

  private set<T>(key: string, data: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error(`Failed to save to localStorage for key ${key}:`, e);
    }
  }

  // Tournaments
  getTournaments(): Tournament[] {
    return this.get<Tournament[]>(KEYS.TOURNAMENTS, INITIAL_TOURNAMENTS);
  }
  setTournaments(tournaments: Tournament[]): void {
    this.set(KEYS.TOURNAMENTS, tournaments);
  }

  // Participants
  getParticipants(): Participant[] {
    return this.get<Participant[]>(KEYS.PARTICIPANTS, INITIAL_PARTICIPANTS);
  }
  setParticipants(participants: Participant[]): void {
    this.set(KEYS.PARTICIPANTS, participants);
  }

  // Teams
  getTeams(): Team[] {
    return this.get<Team[]>(KEYS.TEAMS, INITIAL_TEAMS);
  }
  setTeams(teams: Team[]): void {
    this.set(KEYS.TEAMS, teams);
  }

  // Battle Royale Matches (Free Fire Sinh tồn)
  getBattleRoyaleMatches(): BattleRoyaleMatch[] {
    return this.get<BattleRoyaleMatch[]>(KEYS.BR_MATCHES, INITIAL_BR_MATCHES);
  }
  setBattleRoyaleMatches(matches: BattleRoyaleMatch[]): void {
    this.set(KEYS.BR_MATCHES, matches);
  }

  // Versus Matches (Free Fire Tử chiến & Liên Quân)
  getVersusMatches(): Match[] {
    const list = this.get<Match[]>(KEYS.VERSUS_MATCHES, INITIAL_VERSUS_MATCHES);
    let hasChanges = false;
    const merged = [...list];
    for (const initMatch of INITIAL_VERSUS_MATCHES) {
      if (!merged.some((m) => m.id === initMatch.id)) {
        merged.push(initMatch);
        hasChanges = true;
      }
    }
    if (hasChanges) {
      this.set(KEYS.VERSUS_MATCHES, merged);
      return merged;
    }
    return list;
  }
  setVersusMatches(matches: Match[]): void {
    this.set(KEYS.VERSUS_MATCHES, matches);
  }

  // Archives
  getArchives(): ArchiveRecord[] {
    return this.get<ArchiveRecord[]>(KEYS.ARCHIVES, INITIAL_ARCHIVES);
  }
  setArchives(archives: ArchiveRecord[]): void {
    this.set(KEYS.ARCHIVES, archives);
  }

  // Audit Logs
  getAuditLogs(): AuditLog[] {
    return this.get<AuditLog[]>(KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
  }
  addAuditLog(action: string, targetType: string, targetId: string, details?: string): void {
    const logs = this.getAuditLogs();
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      action,
      targetType,
      targetId,
      performedBy: 'Admin (Trưởng BTC)',
      timestamp: new Date().toISOString(),
      details,
    };
    this.set(KEYS.AUDIT_LOGS, [newLog, ...logs]);
  }

  resetAll(): void {
    localStorage.removeItem(KEYS.TOURNAMENTS);
    localStorage.removeItem(KEYS.PARTICIPANTS);
    localStorage.removeItem(KEYS.TEAMS);
    localStorage.removeItem(KEYS.BR_MATCHES);
    localStorage.removeItem(KEYS.VERSUS_MATCHES);
    localStorage.removeItem(KEYS.ARCHIVES);
    localStorage.removeItem(KEYS.AUDIT_LOGS);
  }
}

export const mockStorage = new MockStorage();
