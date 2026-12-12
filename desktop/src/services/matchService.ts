import { mockStorage } from './mockStorage';
import { Match, MatchStatus } from '@/types';
import { getMapById, getDefaultMapForGame, FreeFireMapId } from '@/constants/maps';

export const matchService = {
  async getMatches(params?: { tournamentId?: string }): Promise<Match[]> {
    let list = mockStorage.getVersusMatches();
    if (params?.tournamentId) {
      list = list.filter((m) => m.tournamentId === params.tournamentId);
    }
    return list;
  },

  async getMatchById(id: string): Promise<Match | undefined> {
    const list = mockStorage.getVersusMatches();
    return list.find((m) => m.id === id);
  },

  async updateMatch(
    id: string,
    updates: {
      scoreA?: number;
      scoreB?: number;
      status?: MatchStatus;
      notes?: string;
      mapId?: FreeFireMapId;
      scheduledTime?: string;
      stageName?: string;
      groupName?: string;
    }
  ): Promise<Match> {
    const list = mockStorage.getVersusMatches();
    const index = list.findIndex((m) => m.id === id);
    if (index === -1) throw new Error('Không tìm thấy trận đấu');

    const current = list[index];
    const newScoreA = updates.scoreA !== undefined ? updates.scoreA : current.scoreA;
    const newScoreB = updates.scoreB !== undefined ? updates.scoreB : current.scoreB;
    const newStatus = updates.status !== undefined ? updates.status : current.status;

    let winnerId: string | undefined = current.winnerTeamId;
    if (newStatus === 'COMPLETED') {
      if (newScoreA > newScoreB) winnerId = current.teamAId;
      else if (newScoreB > newScoreA) winnerId = current.teamBId;
      else winnerId = undefined;
    } else {
      winnerId = undefined;
    }

    const map = updates.mapId ? getMapById(updates.mapId) : undefined;

    const updated: Match = {
      ...current,
      scoreA: newScoreA,
      scoreB: newScoreB,
      status: newStatus,
      winnerTeamId: winnerId,
      notes: updates.notes !== undefined ? updates.notes : current.notes,
      mapId: map ? map.id : current.mapId,
      mapName: map ? map.name : current.mapName,
      mapInternationalName: map ? map.internationalName : current.mapInternationalName,
      scheduledTime: updates.scheduledTime !== undefined ? updates.scheduledTime : current.scheduledTime,
      stageName: updates.stageName !== undefined ? updates.stageName : current.stageName,
      groupName: updates.groupName !== undefined ? updates.groupName : current.groupName,
      updatedBy: 'Admin (Trưởng BTC)',
    };

    list[index] = updated;
    mockStorage.setVersusMatches(list);

    mockStorage.addAuditLog(
      'Cập nhật trận đấu',
      'MATCH',
      id,
      `Trận ${updated.teamAName} vs ${updated.teamBName} (${updated.status})`
    );

    return updated;
  },

  async createMatch(data: {
    tournamentId: string;
    teamAId: string;
    teamBId: string;
    teamAName: string;
    teamBName: string;
    mapId?: FreeFireMapId;
    stageName?: string;
    groupName?: string;
    bestOf?: 1 | 3 | 5;
    scheduledTime?: string;
  }): Promise<Match> {
    const list = mockStorage.getVersusMatches();
    const tournamentMatches = list.filter((m) => m.tournamentId === data.tournamentId);
    const matchNumber = tournamentMatches.length + 1;

    const map = data.mapId ? getMapById(data.mapId) : getDefaultMapForGame(matchNumber);

    const newMatch: Match = {
      id: `vsm-${Date.now()}`,
      tournamentId: data.tournamentId,
      round: 1,
      matchNumber,
      teamAId: data.teamAId,
      teamBId: data.teamBId,
      teamAName: data.teamAName,
      teamBName: data.teamBName,
      scoreA: 0,
      scoreB: 0,
      bestOf: data.bestOf || 3,
      status: 'SCHEDULED',
      mapId: map?.id,
      mapName: map?.name,
      mapInternationalName: map?.internationalName,
      stageName: data.stageName || 'Vòng Bảng',
      groupName: data.groupName || 'Nhánh A',
      scheduledTime: data.scheduledTime || new Date().toISOString(),
    };

    mockStorage.setVersusMatches([...list, newMatch]);
    mockStorage.addAuditLog(
      'Tạo trận đấu đối kháng',
      'MATCH',
      newMatch.id,
      `Đã tạo trận ${newMatch.teamAName} vs ${newMatch.teamBName}`
    );
    return newMatch;
  },
};
