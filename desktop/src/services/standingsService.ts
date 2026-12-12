import { mockStorage } from './mockStorage';
import { StandingRow } from '@/types';

export const standingsService = {
  async getStandings(tournamentId?: string): Promise<StandingRow[]> {
    const allMatches = mockStorage.getVersusMatches();
    const allTeams = mockStorage.getTeams();
    const matches = (!tournamentId || tournamentId === 'ALL') ? allMatches : allMatches.filter((m) => m.tournamentId === tournamentId);
    const teams = (!tournamentId || tournamentId === 'ALL') ? allTeams : allTeams.filter((t) => t.tournamentId === tournamentId);

    const statsMap: Record<string, {
      teamName: string;
      played: number;
      won: number;
      drawn: number;
      lost: number;
      goalsFor: number;
      goalsAgainst: number;
      form: Array<'W' | 'L' | 'D'>;
    }> = {};

    for (const team of teams) {
      statsMap[team.id] = {
        teamName: team.name,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        form: [],
      };
    }

    for (const m of matches) {
      if (m.status !== 'COMPLETED') continue;

      if (!statsMap[m.teamAId]) {
        statsMap[m.teamAId] = { teamName: m.teamAName, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, form: [] };
      }
      if (!statsMap[m.teamBId]) {
        statsMap[m.teamBId] = { teamName: m.teamBName, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, form: [] };
      }

      const teamA = statsMap[m.teamAId];
      const teamB = statsMap[m.teamBId];

      teamA.played += 1;
      teamB.played += 1;
      teamA.goalsFor += m.scoreA;
      teamA.goalsAgainst += m.scoreB;
      teamB.goalsFor += m.scoreB;
      teamB.goalsAgainst += m.scoreA;

      if (m.scoreA > m.scoreB) {
        teamA.won += 1;
        teamB.lost += 1;
        teamA.form.push('W');
        teamB.form.push('L');
      } else if (m.scoreB > m.scoreA) {
        teamB.won += 1;
        teamA.lost += 1;
        teamB.form.push('W');
        teamA.form.push('L');
      } else {
        teamA.drawn += 1;
        teamB.drawn += 1;
        teamA.form.push('D');
        teamB.form.push('D');
      }
    }

    const rows: StandingRow[] = Object.entries(statsMap).map(([teamId, s]) => {
      const goalDifference = s.goalsFor - s.goalsAgainst;
      const points = s.won * 3 + s.drawn * 1;

      return {
        rank: 0,
        teamId,
        teamName: s.teamName,
        played: s.played,
        won: s.won,
        drawn: s.drawn,
        lost: s.lost,
        goalsFor: s.goalsFor,
        goalsAgainst: s.goalsAgainst,
        goalDifference,
        points,
        form: s.form.slice(-5),
      };
    });

    // Sort order: points DESC -> goalDifference DESC -> won DESC
    rows.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      return b.won - a.won;
    });

    rows.forEach((r, idx) => {
      r.rank = idx + 1;
    });

    return rows;
  },
};
