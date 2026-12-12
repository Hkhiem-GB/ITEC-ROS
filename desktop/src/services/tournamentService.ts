import { mockStorage } from './mockStorage';
import { Tournament, TournamentStatus, GameId, TournamentMode } from '@/types';
import { participantService } from './participantService';

export const tournamentService = {
  async getTournaments(filter?: {
    gameId?: GameId | 'ALL';
    status?: TournamentStatus | 'ALL';
    mode?: TournamentMode | 'ALL';
    search?: string;
  }): Promise<Tournament[]> {
    let list = mockStorage.getTournaments();

    if (filter?.gameId && filter.gameId !== 'ALL') {
      list = list.filter((t) => t.gameId === filter.gameId);
    }

    if (filter?.mode && filter.mode !== 'ALL') {
      list = list.filter((t) => t.mode === filter.mode);
    }

    if (filter?.status && filter.status !== 'ALL') {
      list = list.filter((t) => t.status === filter.status);
    }

    if (filter?.search) {
      const q = filter.search.toLowerCase();
      list = list.filter(
        (t) => t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q)
      );
    }

    return list;
  },

  async getTournamentById(id: string): Promise<Tournament | undefined> {
    const list = mockStorage.getTournaments();
    return list.find((t) => t.id === id);
  },

  async createTournament(
    data: Omit<
      Tournament,
      'id' | 'createdAt' | 'updatedAt' | 'participantCount' | 'currentTeamCount' | 'matchCount' | 'googleFormsSyncStatus'
    > & { googleFormsUrl?: string }
  ): Promise<Tournament> {
    const list = mockStorage.getTournaments();
    const now = new Date().toISOString();
    const newTournament: Tournament = {
      ...data,
      id: `tour-${Date.now()}`,
      participantCount: 0,
      currentTeamCount: 0,
      matchCount: 0,
      googleFormsSyncStatus: data.googleFormsUrl?.trim() ? 'CONFIGURED' : 'UNCONFIGURED',
      createdAt: now,
      updatedAt: now,
    };

    mockStorage.setTournaments([newTournament, ...list]);
    mockStorage.addAuditLog(
      'Tạo giải đấu',
      'TOURNAMENT',
      newTournament.id,
      `Đã tạo giải ${newTournament.name} (${newTournament.code}) — Chế độ: ${newTournament.mode}`
    );
    return newTournament;
  },

  async updateTournament(id: string, updates: Partial<Tournament>): Promise<Tournament> {
    const list = mockStorage.getTournaments();
    const index = list.findIndex((t) => t.id === id);
    if (index === -1) throw new Error('Không tìm thấy giải đấu');

    const updated: Tournament = {
      ...list[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    // If Google Forms URL was changed
    if (updates.googleFormsUrl !== undefined) {
      if (!updates.googleFormsUrl?.trim()) {
        updated.googleFormsSyncStatus = 'UNCONFIGURED';
      } else if (list[index].googleFormsUrl !== updates.googleFormsUrl) {
        updated.googleFormsSyncStatus = 'CONFIGURED';
      }
    }

    list[index] = updated;
    mockStorage.setTournaments(list);
    mockStorage.addAuditLog(
      'Cập nhật giải đấu',
      'TOURNAMENT',
      id,
      `Đã chỉnh sửa thông tin giải đấu ${updated.name}`
    );
    return updated;
  },

  async deleteTournament(id: string): Promise<void> {
    let list = mockStorage.getTournaments();
    const target = list.find((t) => t.id === id);
    list = list.filter((t) => t.id !== id);
    mockStorage.setTournaments(list);

    // Clean participants and teams of this tournament
    const allP = mockStorage.getParticipants().filter((p) => p.tournamentId !== id);
    mockStorage.setParticipants(allP);

    const allT = mockStorage.getTeams().filter((t) => t.tournamentId !== id);
    mockStorage.setTeams(allT);

    mockStorage.addAuditLog(
      'Xóa giải đấu',
      'TOURNAMENT',
      id,
      `Đã xóa giải ${target?.name ?? id}`
    );
  },

  async testGoogleFormsConnection(tournamentId: string): Promise<{ success: boolean; message: string }> {
    const tournament = await this.getTournamentById(tournamentId);
    if (!tournament || !tournament.googleFormsUrl?.trim()) {
      return { success: false, message: 'Chưa cấu hình đường dẫn Google Forms' };
    }

    const isValidUrl =
      tournament.googleFormsUrl.includes('google.com/forms') ||
      tournament.googleFormsUrl.includes('docs.google.com');

    if (!isValidUrl) {
      await this.updateTournament(tournamentId, { googleFormsSyncStatus: 'FAILED' });
      return { success: false, message: 'Đường dẫn Google Forms không đúng định dạng chuẩn!' };
    }

    await this.updateTournament(tournamentId, { googleFormsSyncStatus: 'CONFIGURED' });
    return { success: true, message: 'Kết nối kiểm tra biểu mẫu Google Forms hợp lệ!' };
  },

  async syncGoogleForms(tournamentId: string): Promise<{ success: boolean; newCount: number; duplicateCount: number }> {
    const tournament = await this.getTournamentById(tournamentId);
    if (!tournament) throw new Error('Không tìm thấy giải');

    // Update status to SYNCING
    await this.updateTournament(tournamentId, { googleFormsSyncStatus: 'SYNCING' });

    // Generate simulated fresh rows based on game
    let demoRows: Array<{ fullName: string; position: string }> = [];
    if (tournament.gameId === 'free_fire') {
      demoRows = [
        { fullName: 'Lê Văn Khang', position: 'RUSHER' },
        { fullName: 'Phạm Hồng Thái', position: 'SNIPER' },
        { fullName: 'Vũ Minh Tuấn', position: 'SUPPORT' },
        { fullName: 'Đặng Quốc Huy', position: 'BOMBER' },
      ];
    } else {
      demoRows = [
        { fullName: 'Nguyễn Thành Nam', position: 'CAESAR' },
        { fullName: 'Trần Đình Trọng', position: 'JUNGLE' },
        { fullName: 'Lê Quang Hải', position: 'MID' },
        { fullName: 'Vũ Văn Thanh', position: 'DRAGON' },
        { fullName: 'Đoàn Văn Hậu', position: 'SUPPORT' },
      ];
    }

    const result = await participantService.importFromRows(tournamentId, demoRows);

    await this.updateTournament(tournamentId, {
      googleFormsSyncStatus: 'SYNCED',
      lastSyncedAt: new Date().toISOString(),
    });

    return {
      success: true,
      newCount: result.importedCount,
      duplicateCount: result.duplicateCount,
    };
  },
};
