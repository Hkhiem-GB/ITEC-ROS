import { mockStorage } from './mockStorage';
import { Participant, RegistrationStatus, Team } from '@/types';

export const participantService = {
  async getParticipants(params?: {
    tournamentId?: string;
    search?: string;
    position?: string;
    status?: RegistrationStatus | 'ALL';
    teamId?: string | 'ALL' | 'UNASSIGNED';
  }): Promise<Participant[]> {
    let list = mockStorage.getParticipants();

    if (params?.tournamentId) {
      list = list.filter((p) => p.tournamentId === params.tournamentId);
    }

    if (params?.position && params.position !== 'ALL') {
      list = list.filter((p) => p.position.toUpperCase() === params.position?.toUpperCase());
    }

    if (params?.status && params.status !== 'ALL') {
      list = list.filter((p) => p.registrationStatus === params.status);
    }

    if (params?.teamId) {
      if (params.teamId === 'UNASSIGNED') {
        list = list.filter((p) => !p.teamId);
      } else if (params.teamId !== 'ALL') {
        list = list.filter((p) => p.teamId === params.teamId);
      }
    }

    if (params?.search) {
      const q = params.search.toLowerCase();
      // STRICT REQUIREMENT: Only search fullName and position
      list = list.filter(
        (p) =>
          p.fullName.toLowerCase().includes(q) ||
          p.position.toLowerCase().includes(q) ||
          (p.teamName && p.teamName.toLowerCase().includes(q))
      );
    }

    return list;
  },

  async addParticipant(data: {
    tournamentId: string;
    fullName: string;
    teamId?: string;
    position: string;
    registrationStatus?: RegistrationStatus;
  }): Promise<Participant> {
    const list = mockStorage.getParticipants();
    const allTeams = mockStorage.getTeams();
    const tournaments = mockStorage.getTournaments();

    const tour = tournaments.find((t) => t.id === data.tournamentId);
    const maxCapacity = tour?.gameId === 'lien_quan' ? 5 : 4;
    const now = new Date().toISOString();

    let assignedTeam: Team | undefined;
    if (data.teamId && data.teamId !== 'UNASSIGNED') {
      assignedTeam = allTeams.find((t) => t.id === data.teamId && t.tournamentId === data.tournamentId);
      if (!assignedTeam) {
        throw new Error('Đội tuyển đã chọn không tồn tại trong giải đấu này!');
      }

      // Check capacity
      if (assignedTeam.members.length >= maxCapacity) {
        throw new Error(`Đội "${assignedTeam.name}" đã đủ số lượng tối đa (${maxCapacity} thành viên)!`);
      }

      // Check role duplicate
      const roleTaken = assignedTeam.members.some(
        (m) => m.position.toUpperCase() === data.position.trim().toUpperCase()
      );
      if (roleTaken) {
        throw new Error(
          `Vị trí "${data.position}" trong đội "${assignedTeam.name}" đã có thành viên đảm nhiệm! Mỗi vị trí chỉ được 1 người.`
        );
      }
    }

    const newId = `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newParticipant: Participant = {
      id: newId,
      tournamentId: data.tournamentId,
      fullName: data.fullName.trim(),
      position: data.position.trim().toUpperCase(),
      teamId: assignedTeam ? assignedTeam.id : undefined,
      teamName: assignedTeam ? assignedTeam.name : undefined,
      registrationStatus: data.registrationStatus || 'APPROVED',
      createdAt: now,
      updatedAt: now,
    };

    mockStorage.setParticipants([...list, newParticipant]);

    // Update team members if assigned
    if (assignedTeam) {
      assignedTeam.members.push({
        participantId: newParticipant.id,
        fullName: newParticipant.fullName,
        position: newParticipant.position,
      });
      mockStorage.setTeams(allTeams);
    }

    // Update tournament participant count
    const tIndex = tournaments.findIndex((t) => t.id === data.tournamentId);
    if (tIndex !== -1) {
      tournaments[tIndex].participantCount += 1;
      mockStorage.setTournaments(tournaments);
    }

    mockStorage.addAuditLog(
      'Thêm tuyển thủ',
      'PARTICIPANT',
      newParticipant.id,
      `Đã thêm tuyển thủ ${newParticipant.fullName} (Vị trí: ${newParticipant.position}${
        assignedTeam ? ` - Đội: ${assignedTeam.name}` : ''
      })`
    );

    return newParticipant;
  },

  async updateParticipant(
    id: string,
    updates: Partial<Pick<Participant, 'fullName' | 'position' | 'registrationStatus' | 'teamId'>>
  ): Promise<Participant> {
    const list = mockStorage.getParticipants();
    const allTeams = mockStorage.getTeams();
    const tournaments = mockStorage.getTournaments();

    const index = list.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Không tìm thấy tuyển thủ');

    const current = list[index];
    const tour = tournaments.find((t) => t.id === current.tournamentId);
    const maxCapacity = tour?.gameId === 'lien_quan' ? 5 : 4;

    const newFullName = updates.fullName !== undefined ? updates.fullName.trim() : current.fullName;
    const newPosition = updates.position !== undefined ? updates.position.trim().toUpperCase() : current.position;
    const newTeamId = updates.teamId !== undefined ? updates.teamId : current.teamId;

    let targetTeamName = current.teamName;

    // Handle Team and Role Change Validation
    if (newTeamId !== current.teamId) {
      // 1. Remove from old team
      if (current.teamId) {
        const oldTeam = allTeams.find((t) => t.id === current.teamId);
        if (oldTeam) {
          oldTeam.members = oldTeam.members.filter((m) => m.participantId !== id);
        }
      }

      // 2. Add to new team if specified
      if (newTeamId && newTeamId !== 'UNASSIGNED') {
        const newTeam = allTeams.find((t) => t.id === newTeamId && t.tournamentId === current.tournamentId);
        if (!newTeam) throw new Error('Đội tuyển mới không tồn tại');

        if (newTeam.members.length >= maxCapacity) {
          throw new Error(`Đội "${newTeam.name}" đã đủ số lượng tối đa (${maxCapacity} thành viên)!`);
        }

        const roleTaken = newTeam.members.some(
          (m) => m.position.toUpperCase() === newPosition.toUpperCase() && m.participantId !== id
        );
        if (roleTaken) {
          throw new Error(`Vị trí "${newPosition}" trong đội "${newTeam.name}" đã có người đảm nhiệm!`);
        }

        newTeam.members.push({
          participantId: id,
          fullName: newFullName,
          position: newPosition,
        });
        targetTeamName = newTeam.name;
      } else {
        targetTeamName = undefined;
      }

      mockStorage.setTeams(allTeams);
    } else if (newTeamId && newTeamId !== 'UNASSIGNED') {
      // Same team, but position or fullName might have changed
      const team = allTeams.find((t) => t.id === newTeamId);
      if (team) {
        if (newPosition !== current.position) {
          const roleTaken = team.members.some(
            (m) => m.position.toUpperCase() === newPosition.toUpperCase() && m.participantId !== id
          );
          if (roleTaken) {
            throw new Error(`Vị trí "${newPosition}" trong đội "${team.name}" đã có thành viên đảm nhiệm!`);
          }
        }

        // Update member record in team
        const mIndex = team.members.findIndex((m) => m.participantId === id);
        if (mIndex !== -1) {
          team.members[mIndex].fullName = newFullName;
          team.members[mIndex].position = newPosition;
          mockStorage.setTeams(allTeams);
        }
      }
    }

    const updated: Participant = {
      ...current,
      fullName: newFullName,
      position: newPosition,
      teamId: newTeamId === 'UNASSIGNED' ? undefined : newTeamId,
      teamName: targetTeamName,
      registrationStatus: updates.registrationStatus || current.registrationStatus,
      updatedAt: new Date().toISOString(),
    };

    list[index] = updated;
    mockStorage.setParticipants(list);
    return updated;
  },

  async deleteParticipant(id: string): Promise<void> {
    let list = mockStorage.getParticipants();
    const target = list.find((p) => p.id === id);
    if (!target) return;

    // Remove from team if in one
    if (target.teamId) {
      const allTeams = mockStorage.getTeams();
      const team = allTeams.find((t) => t.id === target.teamId);
      if (team) {
        team.members = team.members.filter((m) => m.participantId !== id);
        mockStorage.setTeams(allTeams);
      }
    }

    list = list.filter((p) => p.id !== id);
    mockStorage.setParticipants(list);

    // Update participant count in tournament
    const tournaments = mockStorage.getTournaments();
    const tIndex = tournaments.findIndex((t) => t.id === target.tournamentId);
    if (tIndex !== -1 && tournaments[tIndex].participantCount > 0) {
      tournaments[tIndex].participantCount -= 1;
      mockStorage.setTournaments(tournaments);
    }

    mockStorage.addAuditLog(
      'Xóa tuyển thủ',
      'PARTICIPANT',
      id,
      `Đã xóa tuyển thủ ${target.fullName}`
    );
  },

  async importFromRows(
    tournamentId: string,
    rows: Array<{ fullName: string; position: string }>
  ): Promise<{ importedCount: number; duplicateCount: number }> {
    const existing = await this.getParticipants({ tournamentId });
    const existingNames = new Set(existing.map((p) => p.fullName.toLowerCase()));

    let importedCount = 0;
    let duplicateCount = 0;

    for (const row of rows) {
      if (existingNames.has(row.fullName.toLowerCase())) {
        duplicateCount++;
        continue;
      }

      await this.addParticipant({
        tournamentId,
        fullName: row.fullName,
        position: row.position,
        registrationStatus: 'APPROVED',
      });
      existingNames.add(row.fullName.toLowerCase());
      importedCount++;
    }

    return { importedCount, duplicateCount };
  },
};
