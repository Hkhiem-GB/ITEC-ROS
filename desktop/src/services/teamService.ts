import { mockStorage } from './mockStorage';
import { Team } from '@/types';

export const teamService = {
  async getTeams(tournamentId?: string): Promise<Team[]> {
    let list = mockStorage.getTeams();
    if (tournamentId) {
      list = list.filter((t) => t.tournamentId === tournamentId);
    }
    return list;
  },

  async getTeamById(id: string): Promise<Team | undefined> {
    const list = mockStorage.getTeams();
    return list.find((t) => t.id === id);
  },

  async saveTeams(tournamentId: string, teams: Team[]): Promise<void> {
    const allTeams = mockStorage.getTeams().filter((t) => t.tournamentId !== tournamentId);
    mockStorage.setTeams([...allTeams, ...teams]);

    // Update participant team assignment
    const participants = mockStorage.getParticipants();
    for (const team of teams) {
      for (const member of team.members) {
        const p = participants.find((x) => x.id === member.participantId);
        if (p) {
          p.teamId = team.id;
          p.teamName = team.name;
        }
      }
    }
    mockStorage.setParticipants(participants);

    // Update tournament team count
    const tournaments = mockStorage.getTournaments();
    const t = tournaments.find((x) => x.id === tournamentId);
    if (t) {
      t.currentTeamCount = teams.length;
      mockStorage.setTournaments(tournaments);
    }

    mockStorage.addAuditLog(
      'Cập nhật danh sách đội',
      'TOURNAMENT',
      tournamentId,
      `Đã cập nhật ${teams.length} đội tuyển vào giải đấu`
    );
  },

  async updateTeam(id: string, updates: Partial<Team>): Promise<Team> {
    const list = mockStorage.getTeams();
    const index = list.findIndex((t) => t.id === id);
    if (index === -1) throw new Error('Không tìm thấy đội');

    const updated: Team = {
      ...list[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    list[index] = updated;
    mockStorage.setTeams(list);
    return updated;
  },

  async toggleLockTeam(id: string): Promise<boolean> {
    const list = mockStorage.getTeams();
    const target = list.find((t) => t.id === id);
    if (!target) return false;

    target.isLocked = !target.isLocked;
    target.updatedAt = new Date().toISOString();
    mockStorage.setTeams(list);

    mockStorage.addAuditLog(
      target.isLocked ? 'Khóa đội hình' : 'Mở khóa đội hình',
      'TEAM',
      id,
      `Đội ${target.name} đã được ${target.isLocked ? 'khóa' : 'mở khóa'}`
    );
    return target.isLocked;
  },

  async deleteTeam(id: string): Promise<void> {
    let list = mockStorage.getTeams();
    const target = list.find((t) => t.id === id);
    if (!target) return;

    list = list.filter((t) => t.id !== id);
    mockStorage.setTeams(list);

    // Free up participants
    const participants = mockStorage.getParticipants();
    for (const p of participants) {
      if (p.teamId === id) {
        p.teamId = undefined;
        p.teamName = undefined;
      }
    }
    mockStorage.setParticipants(participants);

    mockStorage.addAuditLog('Xóa đội', 'TEAM', id, `Đã xóa đội ${target.name}`);
  },
};
