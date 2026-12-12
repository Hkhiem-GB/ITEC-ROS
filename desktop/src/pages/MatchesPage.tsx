import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, MapSelect } from '@/components/ui/select';
import { matchService } from '@/services/matchService';
import { battleRoyaleService } from '@/services/battleRoyaleService';
import { tournamentService } from '@/services/tournamentService';
import { teamService } from '@/services/teamService';
import { MatchStatusBadge } from '@/components/matches/MatchStatusBadge';
import { MatchDetailModal } from '@/components/matches/MatchDetailModal';
import {
  Match,
  Tournament,
  BattleRoyaleMatch,
  Team,
} from '@/types';
import {
  FREE_FIRE_MAPS,
  getDefaultMapForGame,
  getMapById,
  FreeFireMapId,
} from '@/constants/maps';
import { getGameLogos } from '@/constants/games';
import { formatDateTime } from '@/lib/utils';
import {
  Swords,
  Trophy,
  Plus,
  Crosshair,
  Compass,
  Calendar,
  ChevronRight,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';

export function MatchesPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>('ALL');
  const [versusMatches, setVersusMatches] = useState<Match[]>([]);
  const [brMatches, setBrMatches] = useState<BattleRoyaleMatch[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);

  // Match Detail Modal (handles view, edit info, and enter scores)
  const [selectedDetailMatch, setSelectedDetailMatch] = useState<{
    type: 'battle_royale' | 'versus';
    match: BattleRoyaleMatch | Match;
  } | null>(null);

  // Create New Battle Royale Match Modal
  const [isCreateBrModalOpen, setIsCreateBrModalOpen] = useState(false);
  const [newBrMatchName, setNewBrMatchName] = useState('');
  const [newBrMapId, setNewBrMapId] = useState<FreeFireMapId>('kalahari');
  const [newBrStage, setNewBrStage] = useState<'GROUP' | 'FINALS'>('GROUP');

  // Create New Versus Match Modal
  const [isCreateVersusModalOpen, setIsCreateVersusModalOpen] = useState(false);
  const [newVsTeamAId, setNewVsTeamAId] = useState('');
  const [newVsTeamBId, setNewVsTeamBId] = useState('');
  const [newVsMapId, setNewVsMapId] = useState<FreeFireMapId>('kalahari');
  const [newVsStageName, setNewVsStageName] = useState('Tứ Kết');
  const [newVsGroupName, setNewVsGroupName] = useState('Nhánh A');
  const [newVsBestOf, setNewVsBestOf] = useState<1 | 3 | 5>(3);

  const loadData = async () => {
    try {
      const [tList, vList, bList, allTeams] = await Promise.all([
        tournamentService.getTournaments(),
        matchService.getMatches({
          tournamentId: selectedTournamentId === 'ALL' ? undefined : selectedTournamentId,
        }),
        battleRoyaleService.getMatches(selectedTournamentId),
        teamService.getTeams(selectedTournamentId === 'ALL' ? undefined : selectedTournamentId),
      ]);
      setTournaments(tList);
      setVersusMatches(vList);
      setBrMatches(bList);
      setTeams(allTeams);

      // Keep detail modal updated if one is open
      if (selectedDetailMatch) {
        if (selectedDetailMatch.type === 'battle_royale') {
          const fresh = bList.find((m) => m.id === selectedDetailMatch.match.id);
          if (fresh) setSelectedDetailMatch({ type: 'battle_royale', match: fresh });
        } else {
          const fresh = vList.find((m) => m.id === selectedDetailMatch.match.id);
          if (fresh) setSelectedDetailMatch({ type: 'versus', match: fresh });
        }
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedTournamentId]);

  const currentTour = tournaments.find((t) => t.id === selectedTournamentId);
  const isSelectedBr = currentTour?.mode === 'BATTLE_ROYALE';
  const isSelectedVersus =
    currentTour?.mode === 'CLASH_SQUAD' || currentTour?.mode === 'STANDARD_5V5';
  const isFreeFire = currentTour ? currentTour.gameId === 'free_fire' : true;

  // --- Handlers for Create Battle Royale Match ---
  const handleOpenCreateBrModal = () => {
    const nextGameNumber = brMatches.filter((m) => m.tournamentId === selectedTournamentId).length + 1;
    const defaultMap = getDefaultMapForGame(nextGameNumber) || FREE_FIRE_MAPS.kalahari;

    setNewBrMatchName(`Trận ${nextGameNumber} — ${defaultMap.name} (${defaultMap.internationalName})`);
    setNewBrMapId(defaultMap.id);
    setNewBrStage(nextGameNumber >= 5 ? 'FINALS' : 'GROUP');
    setIsCreateBrModalOpen(true);
  };

  const handleCreateBrMatch = async () => {
    if (!selectedTournamentId || selectedTournamentId === 'ALL') {
      toast.info('Vui lòng chọn giải đấu Sinh tồn để tạo trận');
      return;
    }
    try {
      await battleRoyaleService.createMatch({
        tournamentId: selectedTournamentId,
        name: newBrMatchName.trim(),
        mapId: newBrMapId,
        stage: newBrStage,
      });
      toast.success('Đã tạo trận đấu Sinh tồn mới thành công!');
      setIsCreateBrModalOpen(false);
      loadData();
    } catch {
      toast.error('Lỗi khi tạo trận đấu');
    }
  };

  // --- Handlers for Create Versus Match ---
  const handleOpenCreateVersusModal = () => {
    const tourTeams = teams.filter((t) => t.tournamentId === selectedTournamentId);
    if (tourTeams.length < 2) {
      toast.error('Giải đấu cần ít nhất 2 đội tuyển để tạo trận đối kháng!');
      return;
    }
    const nextGameNumber = versusMatches.filter((m) => m.tournamentId === selectedTournamentId).length + 1;
    const defaultMap = getDefaultMapForGame(nextGameNumber) || FREE_FIRE_MAPS.kalahari;

    setNewVsTeamAId(tourTeams[0].id);
    setNewVsTeamBId(tourTeams[1].id);
    setNewVsMapId(defaultMap.id);
    setNewVsStageName('Tứ Kết');
    setNewVsGroupName('Nhánh A');
    setNewVsBestOf(3);
    setIsCreateVersusModalOpen(true);
  };

  const handleCreateVersusMatch = async () => {
    if (!selectedTournamentId || selectedTournamentId === 'ALL') {
      toast.info('Vui lòng chọn một giải đấu cụ thể');
      return;
    }
    if (newVsTeamAId === newVsTeamBId) {
      toast.error('Hai đội đối đầu không được trùng nhau');
      return;
    }
    const teamA = teams.find((t) => t.id === newVsTeamAId);
    const teamB = teams.find((t) => t.id === newVsTeamBId);
    if (!teamA || !teamB) {
      toast.error('Đội tuyển không hợp lệ');
      return;
    }
    try {
      await matchService.createMatch({
        tournamentId: selectedTournamentId,
        teamAId: teamA.id,
        teamBId: teamB.id,
        teamAName: teamA.name,
        teamBName: teamB.name,
        mapId: isFreeFire ? newVsMapId : undefined,
        stageName: newVsStageName,
        groupName: newVsGroupName,
        bestOf: newVsBestOf,
      });
      toast.success('Đã tạo trận đối kháng mới thành công!');
      setIsCreateVersusModalOpen(false);
      loadData();
    } catch {
      toast.error('Lỗi khi tạo trận đối kháng');
    }
  };

  const tournamentOptions = [
    { value: 'ALL', label: 'Tất cả giải đấu' },
    ...tournaments.map((t) => ({
      value: t.id,
      label: `${t.name} (${t.code})`,
      subLabel:
        t.mode === 'BATTLE_ROYALE'
          ? 'Free Fire Sinh tồn'
          : t.mode === 'CLASH_SQUAD'
          ? 'Free Fire Tử chiến'
          : 'Liên Quân Mobile',
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center shadow-xs">
              <Swords className="w-4 h-4" />
            </span>
            Điều Hành Trận Đấu & Lựa Chọn Bản Đồ Thi Đấu
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Xem chi tiết trận đấu, chỉnh sửa thông tin, lựa chọn 5 bản đồ chuẩn Free Fire và cập nhật điểm số
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isSelectedBr && (
            <Button
              variant="aurora"
              size="sm"
              onClick={handleOpenCreateBrModal}
              className="text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm trận Sinh tồn
            </Button>
          )}

          {currentTour && currentTour.mode === 'CLASH_SQUAD' && (
            <Button
              variant="aurora"
              size="sm"
              onClick={handleOpenCreateVersusModal}
              className="text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm trận Tử chiến
            </Button>
          )}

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

      {/* Mode Indicator & Default Maps Reminder Banner */}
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
                      ? 'Free Fire Sinh tồn (Squad 4)'
                      : currentTour.mode === 'CLASH_SQUAD'
                      ? 'Free Fire Tử chiến (Squad 4)'
                      : 'Liên Quân Mobile (5v5)'}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {currentTour.mode === 'BATTLE_ROYALE'
                    ? 'Lobby 12 Đội • Bấm vào card để xem chi tiết, chọn bản đồ và cập nhật điểm'
                    : currentTour.mode === 'CLASH_SQUAD'
                    ? 'Đối kháng 4v4 trực diện • Áp dụng 5 bản đồ chuẩn Free Fire • Bấm vào card để xem chi tiết trận đấu'
                    : 'MOBA 5v5 • Bản đồ Bình Nguyên Vô Tận • Thắng / Hòa / Thua'}
                </p>
              </div>
            </div>

            {/* Default map sequence info pill for Free Fire */}
            {isFreeFire && (
              <div className="text-[11px] bg-white/80 backdrop-blur-md border border-indigo-100/80 rounded-2xl p-3 max-w-md shadow-2xs">
                <span className="font-bold text-slate-800 flex items-center gap-1.5 mb-1.5">
                  <Compass className="w-3.5 h-3.5 text-indigo-600" />
                  Thứ tự bản đồ mặc định 5 game:
                </span>
                <div className="flex flex-wrap items-center gap-1 text-[10px] font-semibold text-slate-600">
                  <span className="bg-amber-100/80 text-amber-900 px-2 py-0.5 rounded-md font-bold">G1: Sa Mạc</span>
                  <span className="text-slate-300">→</span>
                  <span className="bg-emerald-100/80 text-emerald-900 px-2 py-0.5 rounded-md font-bold">G2: Đảo Quân Sự</span>
                  <span className="text-slate-300">→</span>
                  <span className="bg-indigo-100/80 text-indigo-900 px-2 py-0.5 rounded-md font-bold">G3: Thế Kỷ</span>
                  <span className="text-slate-300">→</span>
                  <span className="bg-cyan-100/80 text-cyan-900 px-2 py-0.5 rounded-md font-bold">G4: Thiên Đường</span>
                  <span className="text-slate-300">→</span>
                  <span className="bg-pink-100/80 text-pink-900 px-2 py-0.5 rounded-md font-bold">G5: Bình Minh</span>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* 1. BATTLE ROYALE MATCHES SECTION */}
      {(!currentTour || isSelectedBr) && brMatches.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-orange-500" />
              Danh Sách Trận Đấu Sinh Tồn ({brMatches.length} Trận)
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              Nhấn vào card để xem chi tiết trận đấu
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {brMatches.map((m) => {
              const booyah = m.teamResults.find((r) => r.isBooyah);
              const map = getMapById(m.mapId) || getDefaultMapForGame(m.matchNumber) || FREE_FIRE_MAPS.kalahari;

              return (
                <Card
                  key={m.id}
                  variant="glass"
                  onClick={() => setSelectedDetailMatch({ type: 'battle_royale', match: m })}
                  className="overflow-hidden border-indigo-100/80 bg-gradient-to-br from-white/95 via-white/90 to-indigo-50/20 backdrop-blur-xl hover:border-indigo-300 hover:shadow-lg transition-all flex flex-col justify-between cursor-pointer group"
                >
                  <CardHeader className="p-4 pb-3 border-b border-indigo-100/60 bg-gradient-to-r from-indigo-50/40 via-purple-50/20 to-indigo-50/40 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* Map Thumbnail Preview */}
                      <img
                        src={map.thumbnail}
                        alt={map.name}
                        className="w-14 h-9 rounded-lg object-cover shadow-2xs border border-indigo-100 shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-orange-600 bg-orange-50/90 border border-orange-200/80 px-1.5 py-0.5 rounded-md">
                            #{m.matchNumber}
                          </span>
                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {m.name}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                          <span className="font-semibold text-slate-700">
                            Bản đồ: {map.name} ({map.internationalName})
                          </span>
                          <span>•</span>
                          <span>{m.stage === 'GROUP' ? 'Vòng bảng' : 'Vòng chung kết'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <MatchStatusBadge status={m.status} />
                    </div>
                  </CardHeader>

                  <CardContent className="p-4 space-y-3">
                    {m.status === 'COMPLETED' && booyah ? (
                      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-100/90 via-amber-50/90 to-orange-100/70 border border-amber-300/80 flex items-center justify-between shadow-2xs">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-300 text-amber-950 flex items-center justify-center shadow-xs">
                            <Trophy className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-[10px] font-black text-amber-800 uppercase tracking-wider block">
                              👑 Booyah! (Top 1)
                            </span>
                            <span className="text-xs font-black text-amber-950">
                              {booyah.teamName}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black text-amber-950 block">
                            {booyah.totalPoints} Điểm tổng
                          </span>
                          <span className="text-[10px] text-amber-800 font-semibold block">
                            {booyah.killCount} Kills • 12đ Hạng
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-2xl bg-white/80 backdrop-blur-xs border border-indigo-50/80 text-xs text-slate-500 text-center shadow-2xs">
                        Trận đấu đang chờ khởi tranh trên bản đồ <strong>{map.name}</strong>. Bấm để xem chi tiết hoặc cập nhật điểm.
                      </div>
                    )}

                    <div className="pt-2 border-t border-indigo-100/60 flex items-center justify-between text-xs text-slate-500">
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(m.scheduledTime)}
                      </span>
                      <span className="text-indigo-600 font-semibold group-hover:underline flex items-center gap-1 text-[11px]">
                        <Eye className="w-3.5 h-3.5" />
                        Xem chi tiết trận đấu →
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. VERSUS MATCHES SECTION (FREE FIRE TỬ CHIẾN & LIÊN QUÂN) */}
      {(!currentTour || isSelectedVersus) && versusMatches.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Swords className="w-4 h-4 text-indigo-600" />
              Danh Sách Trận Đối Đầu Trực Diện ({versusMatches.length} Trận)
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              Nhấn vào card để xem chi tiết trận đấu
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {versusMatches.map((m) => {
              const isFinished = m.status === 'COMPLETED';
              const tourOfMatch = tournaments.find((t) => t.id === m.tournamentId);
              const isMatchFreeFire = tourOfMatch ? tourOfMatch.gameId === 'free_fire' : isFreeFire;
              const map = isMatchFreeFire
                ? getMapById(m.mapId) || getDefaultMapForGame(m.matchNumber) || FREE_FIRE_MAPS.kalahari
                : undefined;

              return (
                <Card
                  key={m.id}
                  variant="glass"
                  onClick={() => setSelectedDetailMatch({ type: 'versus', match: m })}
                  className="border-indigo-100/80 bg-gradient-to-br from-white/95 via-white/90 to-indigo-50/20 backdrop-blur-xl shadow-xs hover:border-indigo-300 hover:shadow-lg transition-all flex flex-col justify-between cursor-pointer group"
                >
                  <CardHeader className="p-3.5 pb-2.5 border-b border-indigo-100/60 bg-gradient-to-r from-indigo-50/30 to-purple-50/20 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* Map Thumbnail for Free Fire Clash Squad */}
                      {map && (
                        <img
                          src={map.thumbnail}
                          alt={map.name}
                          className="w-12 h-8 rounded-lg object-cover shadow-2xs border border-orange-200 shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] font-bold text-slate-800">
                            {m.stageName || 'Vòng Bảng'}
                          </span>
                          {map && (
                            <span className="text-[10px] font-bold text-orange-700 bg-orange-100/90 px-1.5 py-0.5 rounded border border-orange-200">
                              {map.name}
                            </span>
                          )}
                          <span className="text-[10px] font-mono text-slate-400">
                            BO{m.bestOf || 3}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {formatDateTime(m.scheduledTime)}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <MatchStatusBadge status={m.status} />
                    </div>
                  </CardHeader>

                  <CardContent className="p-4 space-y-3">
                    <div className="space-y-2">
                      {/* Team A */}
                      <div
                        className={`flex items-center justify-between p-2 rounded-xl border transition-all ${
                          isFinished && m.winnerTeamId === m.teamAId
                            ? 'bg-gradient-to-r from-emerald-50/90 via-teal-50/70 to-emerald-50/90 border-emerald-200 font-bold text-emerald-950 shadow-2xs'
                            : 'bg-white/85 backdrop-blur-xs border-indigo-50/80 text-slate-800'
                        }`}
                      >
                        <span className="text-xs truncate">{m.teamAName}</span>
                        <span className="text-sm font-black font-mono tabular-nums px-2.5 py-0.5 rounded-lg bg-white border border-indigo-100 shadow-2xs">
                          {m.scoreA}
                        </span>
                      </div>

                      {/* Team B */}
                      <div
                        className={`flex items-center justify-between p-2 rounded-xl border transition-all ${
                          isFinished && m.winnerTeamId === m.teamBId
                            ? 'bg-gradient-to-r from-emerald-50/90 via-teal-50/70 to-emerald-50/90 border-emerald-200 font-bold text-emerald-950 shadow-2xs'
                            : 'bg-white/85 backdrop-blur-xs border-indigo-50/80 text-slate-800'
                        }`}
                      >
                        <span className="text-xs truncate">{m.teamBName}</span>
                        <span className="text-sm font-black font-mono tabular-nums px-2.5 py-0.5 rounded-lg bg-white border border-indigo-100 shadow-2xs">
                          {m.scoreB}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-indigo-100/60 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 truncate max-w-[130px]">
                        {m.notes || 'Chi tiết trận'}
                      </span>
                      <span className="text-indigo-600 font-semibold group-hover:underline flex items-center gap-1 text-[11px]">
                        <Eye className="w-3.5 h-3.5" />
                        Xem chi tiết trận →
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* --- UNIFIED MATCH DETAIL MODAL (DETAIL VIEW, EDIT INFO, ENTER SCORES) --- */}
      <MatchDetailModal
        isOpen={Boolean(selectedDetailMatch)}
        onClose={() => setSelectedDetailMatch(null)}
        matchType={selectedDetailMatch?.type || 'versus'}
        match={selectedDetailMatch?.match || null}
        gameId={
          currentTour?.gameId ||
          (selectedDetailMatch?.type === 'versus' &&
          (selectedDetailMatch.match as Match).tournamentId === 'tour-lq-5v5-003'
            ? 'lien_quan'
            : 'free_fire')
        }
        tournamentName={
          currentTour?.name ||
          tournaments.find((t) => t.id === selectedDetailMatch?.match?.tournamentId)?.name
        }
        teams={teams}
        onUpdated={loadData}
      />

      {/* --- MODAL: CREATE BATTLE ROYALE MATCH --- */}
      <Dialog
        isOpen={isCreateBrModalOpen}
        onClose={() => setIsCreateBrModalOpen(false)}
        title="Thêm Trận Đấu Sinh Tồn Mới"
        description="Chọn bản đồ thi đấu theo thứ tự chuẩn hoặc tùy chỉnh theo kế hoạch ban tổ chức."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setIsCreateBrModalOpen(false)}>
              Hủy
            </Button>
            <Button variant="aurora" size="sm" onClick={handleCreateBrMatch}>
              Tạo trận
            </Button>
          </div>
        }
      >
        <div className="py-2 space-y-4">
          <div>
            <MapSelect
              label="Lựa chọn bản đồ thi đấu (*):"
              value={newBrMapId}
              onChange={(mapId) => {
                setNewBrMapId(mapId);
                const map = getMapById(mapId);
                const matchNumber =
                  brMatches.filter((m) => m.tournamentId === selectedTournamentId).length + 1;
                setNewBrMatchName(`Trận ${matchNumber} — ${map?.name} (${map?.internationalName})`);
              }}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tên trận đấu hiển thị:
            </label>
            <Input
              value={newBrMatchName}
              onChange={(e) => setNewBrMatchName(e.target.value)}
              placeholder="VD: Trận 2 — Đảo Quân Sự (Bermuda)"
            />
          </div>

          <div>
            <Select
              label="Giai đoạn thi đấu:"
              value={newBrStage}
              onChange={(val) => setNewBrStage(val as 'GROUP' | 'FINALS')}
              options={[
                { value: 'GROUP', label: 'Vòng bảng (GROUP)' },
                { value: 'FINALS', label: 'Vòng chung kết (FINALS)' },
              ]}
            />
          </div>
        </div>
      </Dialog>

      {/* --- MODAL: CREATE VERSUS MATCH (FOR CLASH SQUAD) --- */}
      <Dialog
        isOpen={isCreateVersusModalOpen}
        onClose={() => setIsCreateVersusModalOpen(false)}
        title="Thêm Trận Đấu Tử Chiến Mới"
        description="Lựa chọn bản đồ thi đấu chuẩn Free Fire và 2 đội đối đầu trực tiếp."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setIsCreateVersusModalOpen(false)}>
              Hủy
            </Button>
            <Button variant="aurora" size="sm" onClick={handleCreateVersusMatch}>
              Tạo trận
            </Button>
          </div>
        }
      >
        <div className="py-2 space-y-4">
          {/* Map Select for Clash Squad */}
          <div>
            <MapSelect
              label="Lựa chọn bản đồ thi đấu Tử chiến (*):"
              value={newVsMapId}
              onChange={setNewVsMapId}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Select
                label="Đội tuyển A:"
                value={newVsTeamAId}
                onChange={setNewVsTeamAId}
                options={teams
                  .filter((t) => t.tournamentId === selectedTournamentId)
                  .map((t) => ({ value: t.id, label: t.name }))}
              />
            </div>
            <div>
              <Select
                label="Đội tuyển B:"
                value={newVsTeamBId}
                onChange={setNewVsTeamBId}
                options={teams
                  .filter((t) => t.tournamentId === selectedTournamentId)
                  .map((t) => ({ value: t.id, label: t.name }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Giai đoạn:
              </label>
              <Input
                value={newVsStageName}
                onChange={(e) => setNewVsStageName(e.target.value)}
                placeholder="VD: Tứ Kết, Bán Kết..."
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nhánh đấu / Bảng:
              </label>
              <Input
                value={newVsGroupName}
                onChange={(e) => setNewVsGroupName(e.target.value)}
                placeholder="VD: Nhánh A..."
              />
            </div>
          </div>

          <div>
            <Select
              label="Thể thức số ván (Best of):"
              value={String(newVsBestOf)}
              onChange={(val) => setNewVsBestOf(Number(val) as 1 | 3 | 5)}
              options={[
                { value: '1', label: 'BO1 (1 ván phân định)' },
                { value: '3', label: 'BO3 (Thắng 2 ván trước)' },
                { value: '5', label: 'BO5 (Thắng 3 ván trước - Chung Kết)' },
              ]}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
