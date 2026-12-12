import { Participant, Team, GameId, TournamentFormat, TournamentMode } from '@/types';

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface RandomizeConfig {
  tournamentId: string;
  gameId: GameId;
  mode: TournamentMode;
  format: TournamentFormat;
  participants: Participant[];
  desiredTeamCount?: number;
  existingTeams?: Team[];
}

export interface RandomizeResult {
  success: boolean;
  teams: Team[];
  waitlistedParticipants: Participant[];
  roleCounts: Record<string, number>;
  maxPossibleTeams: number;
  warnings: string[];
}

export const randomizerService = {
  analyzeRoleCounts(participants: Participant[]): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const p of participants) {
      const pos = p.position.toUpperCase();
      counts[pos] = (counts[pos] || 0) + 1;
    }
    return counts;
  },

  calculateMaxPossibleTeams(gameId: GameId, roleCounts: Record<string, number>): number {
    if (gameId === 'free_fire') {
      const rushers = roleCounts['RUSHER'] || 0;
      const snipers = roleCounts['SNIPER'] || 0;
      const supports = roleCounts['SUPPORT'] || 0;
      const bombers = roleCounts['BOMBER'] || 0;
      return Math.min(rushers, snipers, supports, bombers);
    }

    if (gameId === 'lien_quan') {
      const caesar = roleCounts['CAESAR'] || 0;
      const jungle = roleCounts['JUNGLE'] || 0;
      const mid = roleCounts['MID'] || 0;
      const dragon = roleCounts['DRAGON'] || 0;
      const support = roleCounts['SUPPORT'] || 0;
      return Math.min(caesar, jungle, mid, dragon, support);
    }

    return 0;
  },

  generateRandomTeams(config: RandomizeConfig): RandomizeResult {
    const { tournamentId, gameId, participants, existingTeams = [] } = config;
    const roleCounts = this.analyzeRoleCounts(participants);
    const maxPossible = this.calculateMaxPossibleTeams(gameId, roleCounts);
    const warnings: string[] = [];

    // Filter out locked teams which must NEVER be overwritten
    const lockedTeams = existingTeams.filter((t) => t.isLocked);
    const lockedParticipantIds = new Set(
      lockedTeams.flatMap((t) => t.members.map((m) => m.participantId))
    );

    // Only shuffle participants who are not in a locked team
    const availableParticipants = participants.filter(
      (p) => !lockedParticipantIds.has(p.id)
    );

    const availableRoleCounts = this.analyzeRoleCounts(availableParticipants);
    const availableMaxPossible = this.calculateMaxPossibleTeams(gameId, availableRoleCounts);

    // Group participants by role
    const poolByRole: Record<string, Participant[]> = {};
    for (const p of availableParticipants) {
      const pos = p.position.toUpperCase();
      if (!poolByRole[pos]) poolByRole[pos] = [];
      poolByRole[pos].push(p);
    }

    // Shuffle each pool randomly
    for (const role in poolByRole) {
      poolByRole[role] = shuffleArray(poolByRole[role]);
    }

    const generatedTeams: Team[] = [...lockedTeams];
    const waitlisted: Participant[] = [];
    const now = new Date().toISOString();

    if (gameId === 'free_fire') {
      // Free Fire STRICTLY Team 4 (Rusher, Sniper, Support, Bomber)
      const targetCount = config.desiredTeamCount
        ? Math.min(config.desiredTeamCount, availableMaxPossible)
        : availableMaxPossible;

      if (targetCount === 0 && lockedTeams.length === 0) {
        return {
          success: false,
          teams: [],
          waitlistedParticipants: participants,
          roleCounts,
          maxPossibleTeams: 0,
          warnings: [
            'Không đủ 4 vị trí thi đấu (Tiên phong, Xạ thủ, Hỗ trợ, Bomber) để tạo ít nhất 1 đội Squad 4 người!',
          ],
        };
      }

      const rushers = [...(poolByRole['RUSHER'] || [])];
      const snipers = [...(poolByRole['SNIPER'] || [])];
      const supports = [...(poolByRole['SUPPORT'] || [])];
      const bombers = [...(poolByRole['BOMBER'] || [])];

      for (let i = 0; i < targetCount; i++) {
        const teamNumber = lockedTeams.length + i + 1;
        const r = rushers.pop()!;
        const s = snipers.pop()!;
        const sp = supports.pop()!;
        const b = bombers.pop()!;

        generatedTeams.push({
          id: `team-ff-${Date.now()}-${teamNumber}`,
          tournamentId,
          name: `Team ${teamNumber}`,
          members: [
            { participantId: r.id, fullName: r.fullName, position: 'RUSHER' },
            { participantId: s.id, fullName: s.fullName, position: 'SNIPER' },
            { participantId: sp.id, fullName: sp.fullName, position: 'SUPPORT' },
            { participantId: b.id, fullName: b.fullName, position: 'BOMBER' },
          ],
          isLocked: false,
          seedNumber: teamNumber,
          createdAt: now,
          updatedAt: now,
        });
      }

      waitlisted.push(...rushers, ...snipers, ...supports, ...bombers);
    } else if (gameId === 'lien_quan') {
      // Liên Quân Mobile STRICTLY Team 5 (Caesar, Jungle, Mid, Dragon, Support)
      const targetCount = config.desiredTeamCount
        ? Math.min(config.desiredTeamCount, availableMaxPossible)
        : availableMaxPossible;

      if (targetCount === 0 && lockedTeams.length === 0) {
        return {
          success: false,
          teams: [],
          waitlistedParticipants: participants,
          roleCounts,
          maxPossibleTeams: 0,
          warnings: [
            'Không đủ 5 vị trí Liên Quân (Caesar, Rừng, Mid, Dragon, Trợ thủ) để tạo đội 5v5!',
          ],
        };
      }

      const caesar = [...(poolByRole['CAESAR'] || [])];
      const jungle = [...(poolByRole['JUNGLE'] || [])];
      const mid = [...(poolByRole['MID'] || [])];
      const dragon = [...(poolByRole['DRAGON'] || [])];
      const support = [...(poolByRole['SUPPORT'] || [])];

      for (let i = 0; i < targetCount; i++) {
        const teamNumber = lockedTeams.length + i + 1;
        const c = caesar.pop()!;
        const j = jungle.pop()!;
        const m = mid.pop()!;
        const d = dragon.pop()!;
        const sp = support.pop()!;

        generatedTeams.push({
          id: `team-lq-${Date.now()}-${teamNumber}`,
          tournamentId,
          name: `Team ${teamNumber}`,
          members: [
            { participantId: c.id, fullName: c.fullName, position: 'CAESAR' },
            { participantId: j.id, fullName: j.fullName, position: 'JUNGLE' },
            { participantId: m.id, fullName: m.fullName, position: 'MID' },
            { participantId: d.id, fullName: d.fullName, position: 'DRAGON' },
            { participantId: sp.id, fullName: sp.fullName, position: 'SUPPORT' },
          ],
          isLocked: false,
          seedNumber: teamNumber,
          createdAt: now,
          updatedAt: now,
        });
      }

      waitlisted.push(...caesar, ...jungle, ...mid, ...dragon, ...support);
    }

    return {
      success: generatedTeams.length > 0,
      teams: generatedTeams,
      waitlistedParticipants: waitlisted,
      roleCounts,
      maxPossibleTeams: maxPossible,
      warnings,
    };
  },
};
