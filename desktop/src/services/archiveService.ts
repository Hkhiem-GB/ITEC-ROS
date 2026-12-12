import { mockStorage } from './mockStorage';
import { ArchiveRecord } from '@/types';

export const archiveService = {
  async getArchives(): Promise<ArchiveRecord[]> {
    return mockStorage.getArchives();
  },

  async archiveTournament(tournamentId: string): Promise<ArchiveRecord> {
    const tournaments = mockStorage.getTournaments();
    const target = tournaments.find((t) => t.id === tournamentId);
    if (!target) throw new Error('Không tìm thấy giải đấu');
    if (target.status !== 'COMPLETED') {
      throw new Error('Chỉ giải đấu có trạng thái COMPLETED mới được phép lưu trữ (Archive)');
    }

    target.status = 'ARCHIVED';
    mockStorage.setTournaments(tournaments);

    const archives = mockStorage.getArchives();
    const newRecord: ArchiveRecord = {
      id: `arch-${Date.now()}`,
      tournamentId: target.id,
      tournamentCode: target.code,
      tournamentName: target.name,
      gameId: target.gameId,
      mode: target.mode,
      format: target.format,
      participantCount: target.participantCount,
      teamCount: target.currentTeamCount,
      winnerTeamName: 'Phượng Hoàng Lửa (Team 1)',
      completedAt: target.endDate || new Date().toISOString(),
      archivedAt: new Date().toISOString(),
      archiveSizeKb: 168,
      checksum: `sha256-${Math.random().toString(36).substring(2, 15)}`,
      status: 'ARCHIVED',
    };

    mockStorage.setArchives([newRecord, ...archives]);
    mockStorage.addAuditLog(
      'Lưu trữ giải đấu (Archive)',
      'TOURNAMENT',
      tournamentId,
      `Đã đóng gói và lưu trữ toàn bộ dữ liệu giải ${target.name}`
    );

    return newRecord;
  },

  async restoreTournament(archiveId: string) {
    const archives = mockStorage.getArchives();
    const record = archives.find((a) => a.id === archiveId);
    if (!record) throw new Error('Không tìm thấy bản ghi lưu trữ');

    record.status = 'RESTORED';
    mockStorage.setArchives(archives);

    // Also update tournament status back to COMPLETED
    const tournaments = mockStorage.getTournaments();
    const target = tournaments.find((t) => t.id === record.tournamentId);
    if (target) {
      target.status = 'COMPLETED';
      mockStorage.setTournaments(tournaments);
    }

    mockStorage.addAuditLog(
      'Khôi phục giải đấu',
      'TOURNAMENT',
      record.tournamentId,
      `Đã khôi phục giải ${record.tournamentName} từ kho lưu trữ`
    );

    return record;
  },
};
