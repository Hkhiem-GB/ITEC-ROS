import { mockStorage } from './mockStorage';
import {
  BattleRoyaleMatch,
  BattleRoyaleTeamMatchResult,
  BattleRoyaleStandingRow,
  FREE_FIRE_PLACEMENT_POINTS,
} from '@/types';
import { getDefaultMapForGame, getMapById, FREE_FIRE_MAPS, FreeFireMapId } from '@/constants/maps';

export const battleRoyaleService = {
  async getMatches(tournamentId?: string): Promise<BattleRoyaleMatch[]> {
    const list = mockStorage.getBattleRoyaleMatches();
    if (!tournamentId || tournamentId === 'ALL') return list;
    return list.filter((m) => m.tournamentId === tournamentId);
  },

  async getMatchById(matchId: string): Promise<BattleRoyaleMatch | undefined> {
    const list = mockStorage.getBattleRoyaleMatches();
    return list.find((m) => m.id === matchId);
  },

  async createMatch(data: {
    tournamentId: string;
    name?: string;
    mapId?: FreeFireMapId;
    stage: 'GROUP' | 'FINALS';
    scheduledTime?: string;
  }): Promise<BattleRoyaleMatch> {
    const list = mockStorage.getBattleRoyaleMatches();
    const tournamentMatches = list.filter((m) => m.tournamentId === data.tournamentId);
    const matchNumber = tournamentMatches.length + 1;

    // Determine map: either specified or default according to game 1-5 rule
    const map = data.mapId ? getMapById(data.mapId) : getDefaultMapForGame(matchNumber) || FREE_FIRE_MAPS.kalahari;

    const matchName = data.name?.trim() || `Trận ${matchNumber} — ${map?.name || 'Sa Mạc'} (${map?.internationalName || 'Kalahari'})`;

    const newMatch: BattleRoyaleMatch = {
      id: `brm-${Date.now()}`,
      tournamentId: data.tournamentId,
      matchNumber,
      name: matchName,
      mapId: map?.id || 'kalahari',
      mapName: map?.name || 'Sa Mạc',
      mapInternationalName: map?.internationalName || 'Kalahari',
      stage: data.stage,
      status: 'SCHEDULED',
      scheduledTime: data.scheduledTime || new Date().toISOString(),
      teamResults: [],
    };

    mockStorage.setBattleRoyaleMatches([...list, newMatch]);
    mockStorage.addAuditLog(
      'Tạo trận đấu Sinh tồn',
      'MATCH',
      newMatch.id,
      `Đã tạo ${newMatch.name} (Bản đồ: ${newMatch.mapName})`
    );
    return newMatch;
  },

  async updateMatchMap(matchId: string, mapId: FreeFireMapId): Promise<BattleRoyaleMatch> {
    const list = mockStorage.getBattleRoyaleMatches();
    const index = list.findIndex((m) => m.id === matchId);
    if (index === -1) throw new Error('Không tìm thấy trận đấu');

    const map = getMapById(mapId);
    if (!map) throw new Error('Bản đồ không hợp lệ');

    const updated: BattleRoyaleMatch = {
      ...list[index],
      mapId: map.id,
      mapName: map.name,
      mapInternationalName: map.internationalName,
      name: `Trận ${list[index].matchNumber} — ${map.name} (${map.internationalName})`,
    };

    list[index] = updated;
    mockStorage.setBattleRoyaleMatches(list);
    return updated;
  },

  async updateMatchDetails(
    matchId: string,
    updates: {
      name?: string;
      mapId?: FreeFireMapId;
      stage?: 'GROUP' | 'FINALS';
      status?: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
      scheduledTime?: string;
      notes?: string;
    }
  ): Promise<BattleRoyaleMatch> {
    const list = mockStorage.getBattleRoyaleMatches();
    const index = list.findIndex((m) => m.id === matchId);
    if (index === -1) throw new Error('Không tìm thấy trận đấu');

    const current = list[index];
    const map = updates.mapId ? getMapById(updates.mapId) : undefined;

    const updated: BattleRoyaleMatch = {
      ...current,
      name: updates.name !== undefined ? updates.name : current.name,
      stage: updates.stage !== undefined ? updates.stage : current.stage,
      status: updates.status !== undefined ? updates.status : current.status,
      scheduledTime: updates.scheduledTime !== undefined ? updates.scheduledTime : current.scheduledTime,
      notes: updates.notes !== undefined ? updates.notes : current.notes,
      mapId: map ? map.id : current.mapId,
      mapName: map ? map.name : current.mapName,
      mapInternationalName: map ? map.internationalName : current.mapInternationalName,
    };

    list[index] = updated;
    mockStorage.setBattleRoyaleMatches(list);
    mockStorage.addAuditLog(
      'Cập nhật thông tin trận Sinh tồn',
      'MATCH',
      matchId,
      `Đã cập nhật ${updated.name} (${updated.status})`
    );
    return updated;
  },

  async saveMatchResults(
    matchId: string,
    rawResults: Array<{
      teamId: string;
      teamName: string;
      placementRank: number;
      killCount: number;
    }>
  ): Promise<BattleRoyaleMatch> {
    // 1. Validation
    const ranks = rawResults.map((r) => r.placementRank);
    const uniqueRanks = new Set(ranks);
    if (uniqueRanks.size !== ranks.length) {
      throw new Error('Thứ hạng của các đội trong cùng một trận không được phép trùng nhau!');
    }

    for (const r of rawResults) {
      if (r.placementRank < 1 || r.placementRank > 12) {
        throw new Error(`Thứ hạng không hợp lệ cho đội ${r.teamName}. Thứ hạng phải từ Top 1 đến Top 12.`);
      }
      if (r.killCount < 0) {
        throw new Error(`Số lượng kill không được âm cho đội ${r.teamName}.`);
      }
    }

    // 2. Compute exact scores
    const teamResults: BattleRoyaleTeamMatchResult[] = rawResults.map((r) => {
      const placementPoints = FREE_FIRE_PLACEMENT_POINTS[r.placementRank] ?? 0;
      const killPoints = r.killCount * 1;
      const totalPoints = placementPoints + killPoints;
      const isBooyah = r.placementRank === 1;

      return {
        teamId: r.teamId,
        teamName: r.teamName,
        placementRank: r.placementRank,
        placementPoints,
        killCount: r.killCount,
        killPoints,
        totalPoints,
        isBooyah,
      };
    });

    const list = mockStorage.getBattleRoyaleMatches();
    const index = list.findIndex((m) => m.id === matchId);
    if (index === -1) throw new Error('Không tìm thấy trận đấu');

    const updated: BattleRoyaleMatch = {
      ...list[index],
      status: 'COMPLETED',
      teamResults,
    };

    list[index] = updated;
    mockStorage.setBattleRoyaleMatches(list);

    const booyahTeam = teamResults.find((r) => r.isBooyah);
    mockStorage.addAuditLog(
      'Nhập kết quả Sinh tồn',
      'MATCH',
      matchId,
      `Đã cập nhật ${updated.name}. Booyah: ${booyahTeam?.teamName ?? 'N/A'}`
    );

    return updated;
  },

  async getStandings(tournamentId: string): Promise<BattleRoyaleStandingRow[]> {
    const matches = await this.getMatches(tournamentId);
    const teams = mockStorage.getTeams().filter((t) => t.tournamentId === tournamentId);

    const statsMap: Record<
      string,
      {
        teamName: string;
        booyahCount: number;
        placementPoints: number;
        totalKills: number;
        matchesPlayed: number;
      }
    > = {};

    // Initialize all teams
    for (const team of teams) {
      statsMap[team.id] = {
        teamName: team.name,
        booyahCount: 0,
        placementPoints: 0,
        totalKills: 0,
        matchesPlayed: 0,
      };
    }

    // Aggregate results from COMPLETED matches
    for (const match of matches) {
      if (match.status !== 'COMPLETED') continue;

      for (const res of match.teamResults) {
        if (!statsMap[res.teamId]) {
          statsMap[res.teamId] = {
            teamName: res.teamName,
            booyahCount: 0,
            placementPoints: 0,
            totalKills: 0,
            matchesPlayed: 0,
          };
        }

        const teamStat = statsMap[res.teamId];
        teamStat.matchesPlayed += 1;
        teamStat.placementPoints += res.placementPoints;
        teamStat.totalKills += res.killCount;
        if (res.isBooyah) {
          teamStat.booyahCount += 1;
        }
      }
    }

    // Convert to row array and sort
    const rows: BattleRoyaleStandingRow[] = Object.entries(statsMap).map(([teamId, s]) => {
      const killPoints = s.totalKills * 1;
      const totalPoints = s.placementPoints + killPoints;

      return {
        rank: 0,
        teamId,
        teamName: s.teamName,
        booyahCount: s.booyahCount,
        placementPoints: s.placementPoints,
        totalKills: s.totalKills,
        killPoints,
        totalPoints,
        matchesPlayed: s.matchesPlayed,
      };
    });

    // Sort order: totalPoints DESC -> booyahCount DESC -> totalKills DESC -> placementPoints DESC
    rows.sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      if (b.booyahCount !== a.booyahCount) return b.booyahCount - a.booyahCount;
      if (b.totalKills !== a.totalKills) return b.totalKills - a.totalKills;
      return b.placementPoints - a.placementPoints;
    });

    // Assign rank 1, 2, 3...
    rows.forEach((r, idx) => {
      r.rank = idx + 1;
    });

    return rows;
  },
};
