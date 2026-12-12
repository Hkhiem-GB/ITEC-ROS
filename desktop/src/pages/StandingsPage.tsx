import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { standingsService } from '@/services/standingsService';
import { battleRoyaleService } from '@/services/battleRoyaleService';
import { tournamentService } from '@/services/tournamentService';
import { StandingRow, BattleRoyaleStandingRow, Tournament } from '@/types';
import { getGameLogos } from '@/constants/games';
import {
  BarChart3,
  Trophy,
  Download,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';

export function StandingsPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>('');
  const [versusStandings, setVersusStandings] = useState<StandingRow[]>([]);
  const [brStandings, setBrStandings] = useState<BattleRoyaleStandingRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      setLoading(true);
      try {
        const tList = await tournamentService.getTournaments();
        setTournaments(tList);
        if (tList.length > 0) {
          setSelectedTournamentId(tList[0].id);
        }
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const loadStandingsData = async (tourId: string) => {
    if (!tourId) return;
    setLoading(true);
    try {
      const tour = tournaments.find((t) => t.id === tourId);
      if (tour?.mode === 'BATTLE_ROYALE') {
        const brData = await battleRoyaleService.getStandings(tourId);
        setBrStandings(brData);
      } else {
        const vData = await standingsService.getStandings(tourId);
        setVersusStandings(vData);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedTournamentId) {
      loadStandingsData(selectedTournamentId);
    }
  }, [selectedTournamentId, tournaments]);

  const currentTour = tournaments.find((t) => t.id === selectedTournamentId);
  const isBattleRoyale = currentTour?.mode === 'BATTLE_ROYALE';

  const handleExportCSV = () => {
    if (!currentTour) return;
    let csvContent = 'data:text/csv;charset=utf-8,';

    if (isBattleRoyale) {
      csvContent += 'Hang,Ten doi,Booyah,Diem hang,Tong Kill,Diem tong\n';
      brStandings.forEach((r) => {
        csvContent += `${r.rank},"${r.teamName}",${r.booyahCount},${r.placementPoints},${r.totalKills},${r.totalPoints}\n`;
      });
    } else {
      csvContent += 'Hang,Doi tuyen,Tran,Thang,Hoa,Thua,Hieu so,Diem\n';
      versusStandings.forEach((r) => {
        csvContent += `${r.rank},"${r.teamName}",${r.played},${r.won},${r.drawn},${r.lost},${r.goalDifference},${r.points}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ITECROS-BANG-DIEM-${currentTour.code}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Đã xuất file bảng điểm giải ${currentTour.name}!`);
  };

  const tournamentOptions = tournaments.map((t) => ({
    value: t.id,
    label: `${t.name} (${t.code})`,
    subLabel: t.mode === 'BATTLE_ROYALE' ? 'Free Fire Sinh tồn' : t.mode === 'CLASH_SQUAD' ? 'Free Fire Tử chiến' : 'Liên Quân 5v5',
  }));

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-400 via-orange-500 to-rose-500 text-white flex items-center justify-center shadow-xs">
              <BarChart3 className="w-4 h-4" />
            </span>
            Bảng Xếp Hạng & Chỉ Số Thi Đấu
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tổng hợp kết quả xếp hạng tức thời: Chuẩn Sinh tồn (Booyah/Điểm hạng/Kill) và Chuẩn Đối đầu (Thắng/Hòa/Thua)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCSV}
            className="text-xs font-semibold bg-white"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất file CSV
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => loadStandingsData(selectedTournamentId)}
            disabled={loading}
            className="text-xs font-semibold bg-white"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : ''}`} />
            Làm mới
          </Button>

          <div className="w-64">
            <Select
              value={selectedTournamentId}
              onChange={setSelectedTournamentId}
              options={tournamentOptions}
              size="md"
            />
          </div>
        </div>
      </div>

      {/* Tournament Indicator Banner */}
      {currentTour && (
        <Card
          variant="glass"
          className="p-4.5 border-indigo-100/80 bg-gradient-to-r from-white/95 via-indigo-50/25 to-purple-50/20 backdrop-blur-xl shadow-xs"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3.5">
              <img
                src={getGameLogos(currentTour.gameId).imgLogo}
                alt={currentTour.gameId}
                className="w-12 h-12 rounded-xl object-cover shrink-0 shadow-xs border border-indigo-200"
              />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <img
                    src={getGameLogos(currentTour.gameId).nameLogo}
                    alt={currentTour.gameId}
                    className="h-3.5 max-w-[85px] object-contain opacity-90"
                  />
                  <span className="font-bold text-slate-900 text-sm">{currentTour.name}</span>
                  <Badge
                    variant={
                      currentTour.mode === 'BATTLE_ROYALE'
                        ? 'warning'
                        : currentTour.mode === 'CLASH_SQUAD'
                        ? 'danger'
                        : 'info'
                    }
                  >
                    {currentTour.mode === 'BATTLE_ROYALE'
                      ? 'Sinh tồn (Squad 4)'
                      : currentTour.mode === 'CLASH_SQUAD'
                      ? 'Tử chiến (Squad 4)'
                      : 'Liên Quân (5v5)'}
                  </Badge>
                </div>
                <p className="text-slate-500 mt-1">
                  Mã giải: <strong className="font-mono text-indigo-700">{currentTour.code}</strong> • Trạng thái:{' '}
                  <strong className="text-emerald-700">{currentTour.status}</strong>
                </p>
              </div>
            </div>

            {/* Scoring rule reminder */}
            {isBattleRoyale ? (
              <div className="text-[11px] text-slate-700 bg-white/80 backdrop-blur-md p-3 rounded-2xl border border-orange-200/80 max-w-md shadow-2xs">
                <strong className="text-orange-900 block mb-0.5">Quy tắc tính điểm Sinh tồn chuẩn:</strong>
                Top 1: 12đ, Top 2: 9đ, Top 3: 8đ, Top 4: 7đ, Top 5: 6đ, Top 6: 5đ, Top 7: 4đ, Top 8: 3đ, Top 9: 2đ, Top 10: 1đ, Top 11-12: 0đ. <strong>Mỗi Kill = 1 điểm</strong>.
              </div>
            ) : (
              <div className="text-[11px] text-slate-700 bg-white/80 backdrop-blur-md p-3 rounded-2xl border border-indigo-200/80 max-w-md shadow-2xs">
                <strong className="text-indigo-900 block mb-0.5">Quy tắc tính điểm Đối đầu:</strong>
                Thắng: 3 điểm • Hòa: 1 điểm • Thua: 0 điểm. Xếp hạng ưu tiên Điểm số → Hiệu số → Số trận thắng.
              </div>
            )}
          </div>
        </Card>
      )}

      {/* TABLE 1: BATTLE ROYALE STANDINGS */}
      {isBattleRoyale && (
        <Card
          variant="glass"
          className="overflow-hidden border-indigo-100/80 bg-gradient-to-br from-white/95 via-white/90 to-indigo-50/20 backdrop-blur-xl shadow-xs"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gradient-to-r from-indigo-50/90 via-purple-50/70 to-indigo-50/90 border-b border-indigo-100/80 text-slate-700 font-black uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4 w-14 text-center">Hạng</th>
                  <th className="py-3 px-4">Tên đội</th>
                  <th className="py-3 px-4 text-center">Số trận</th>
                  <th className="py-3 px-4 text-center">Booyah! (Top 1)</th>
                  <th className="py-3 px-4 text-center">Điểm hạng</th>
                  <th className="py-3 px-4 text-center">Tổng Kill</th>
                  <th className="py-3 px-4 text-right font-black text-slate-900 text-sm">Điểm tổng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-50/80 bg-white/60 backdrop-blur-xs">
                {brStandings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      Chưa có dữ liệu thi đấu nào được ghi nhận cho giải Sinh tồn này.
                    </td>
                  </tr>
                ) : (
                  brStandings.map((s) => (
                    <tr
                      key={s.teamId}
                      className={`hover:bg-indigo-50/30 transition-colors ${
                        s.rank === 1
                          ? 'bg-gradient-to-r from-amber-100/70 via-amber-50/80 to-orange-100/40 text-amber-950 font-bold'
                          : s.rank === 2
                          ? 'bg-slate-50/70'
                          : s.rank === 3
                          ? 'bg-amber-50/30'
                          : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 text-center font-black">
                        <span
                          className={`w-7 h-7 rounded-xl inline-flex items-center justify-center text-xs font-bold font-mono shadow-2xs ${
                            s.rank === 1
                              ? 'bg-gradient-to-tr from-amber-400 to-amber-300 text-amber-950 font-black ring-2 ring-amber-400/40 shadow-amber-500/20 shadow-md'
                              : s.rank === 2
                              ? 'bg-gradient-to-tr from-slate-200 to-slate-100 text-slate-800 font-black ring-1 ring-slate-300'
                              : s.rank === 3
                              ? 'bg-gradient-to-tr from-amber-700 to-amber-600 text-white font-black ring-1 ring-amber-700/40'
                              : 'text-slate-500 bg-slate-100/80'
                          }`}
                        >
                          {s.rank}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          {s.rank === 1 && <Trophy className="w-4 h-4 text-amber-500" />}
                          <span>{s.teamName}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono text-slate-600">
                        {s.matchesPlayed}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        {s.booyahCount > 0 ? (
                          <span className="inline-flex items-center gap-1 font-bold text-amber-800 bg-amber-50/90 px-2 py-0.5 rounded-full border border-amber-200 text-[11px] shadow-2xs">
                            <Trophy className="w-3 h-3 text-amber-500" />
                            {s.booyahCount}
                          </span>
                        ) : (
                          <span className="text-slate-400 font-mono">0</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono font-semibold text-slate-700">
                        {s.placementPoints}
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono font-semibold text-slate-700">
                        {s.totalKills}
                      </td>

                      <td className="py-3.5 px-4 text-right font-black font-mono text-base text-orange-600">
                        {s.totalPoints}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TABLE 2: VERSUS HEAD-TO-HEAD STANDINGS */}
      {!isBattleRoyale && (
        <Card
          variant="glass"
          className="overflow-hidden border-indigo-100/80 bg-gradient-to-br from-white/95 via-white/90 to-indigo-50/20 backdrop-blur-xl shadow-xs"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gradient-to-r from-indigo-50/90 via-purple-50/70 to-indigo-50/90 border-b border-indigo-100/80 text-slate-700 font-black uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">Hạng</th>
                  <th className="py-3 px-4">Đội tuyển</th>
                  <th className="py-3 px-4 text-center">Trận</th>
                  <th className="py-3 px-4 text-center">Thắng</th>
                  <th className="py-3 px-4 text-center">Hòa</th>
                  <th className="py-3 px-4 text-center">Thua</th>
                  <th className="py-3 px-4 text-center">Hiệu số</th>
                  <th className="py-3 px-4 text-center font-black text-slate-900 text-sm">Điểm</th>
                  <th className="py-3 px-4 text-center">Phong độ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-50/80 bg-white/60 backdrop-blur-xs">
                {versusStandings.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400">
                      Chưa có trận đấu đối đầu nào được cập nhật kết quả.
                    </td>
                  </tr>
                ) : (
                  versusStandings.map((s) => (
                    <tr
                      key={s.teamId}
                      className={`hover:bg-indigo-50/30 transition-colors ${
                        s.rank <= 2 ? 'bg-emerald-50/40' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 text-center font-black">
                        <span
                          className={`w-6 h-6 rounded-lg inline-flex items-center justify-center text-xs font-mono font-bold shadow-2xs ${
                            s.rank === 1
                              ? 'bg-gradient-to-tr from-amber-400 to-amber-300 text-amber-950 font-black ring-1 ring-amber-400'
                              : s.rank === 2
                              ? 'bg-slate-200 text-slate-800 font-black'
                              : s.rank === 3
                              ? 'bg-amber-700 text-white font-black'
                              : 'text-slate-400'
                          }`}
                        >
                          {s.rank}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900">{s.teamName}</td>
                      <td className="py-3.5 px-4 text-center font-mono text-slate-600">{s.played}</td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-600">
                        {s.won}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono text-slate-500">{s.drawn}</td>
                      <td className="py-3.5 px-4 text-center font-mono text-rose-500">{s.lost}</td>
                      <td className="py-3.5 px-4 text-center font-mono font-semibold text-slate-700">
                        {s.goalDifference > 0 ? `+${s.goalDifference}` : s.goalDifference}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-black text-sm text-slate-900">
                        {s.points}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {s.form?.map((f, i) => (
                            <span
                              key={i}
                              className={`w-4 h-4 rounded-md text-[9px] font-black inline-flex items-center justify-center shadow-2xs ${
                                f === 'W'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : f === 'D'
                                  ? 'bg-slate-100 text-slate-700 border border-slate-200'
                                  : 'bg-rose-100 text-rose-800 border border-rose-200'
                              }`}
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
