import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Select } from '@/components/ui/select';
import { tournamentService } from '@/services/tournamentService';
import { participantService } from '@/services/participantService';
import { teamService } from '@/services/teamService';
import { randomizerService, RandomizeResult } from '@/services/randomizerService';
import { getGameById, getRoleMeta, getGameLogos } from '@/constants/games';
import { Tournament, Participant, Team } from '@/types';
import {
  Shuffle,
  Users,
  Check,
  AlertTriangle,
  Sparkles,
  Lock,
  Layers,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  Flame,
  Gamepad2,
  Wand2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export function RandomizerPage() {
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTourId, setSelectedTourId] = useState<string>('');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [existingTeams, setExistingTeams] = useState<Team[]>([]);
  const [randomizeResult, setRandomizeResult] = useState<RandomizeResult | null>(null);
  const [isShuffling, setIsShuffling] = useState(false);
  const [loading, setLoading] = useState(true);

  // Re-roll confirm dialog
  const [showRerollConfirm, setShowRerollConfirm] = useState(false);

  useEffect(() => {
    async function init() {
      setLoading(true);
      try {
        const tList = await tournamentService.getTournaments();
        setTournaments(tList);
        if (tList.length > 0) {
          setSelectedTourId(tList[0].id);
        }
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const loadTournamentData = async (tourId: string) => {
    if (!tourId) return;
    const [pList, tList] = await Promise.all([
      participantService.getParticipants({ tournamentId: tourId }),
      teamService.getTeams(tourId),
    ]);
    setParticipants(pList);
    setExistingTeams(tList);
    setRandomizeResult(null);
  };

  useEffect(() => {
    if (selectedTourId) {
      loadTournamentData(selectedTourId);
    }
  }, [selectedTourId]);

  const currentTour = tournaments.find((t) => t.id === selectedTourId);
  const game = currentTour ? getGameById(currentTour.gameId) : null;
  const roleCounts = randomizerService.analyzeRoleCounts(participants);
  const maxTeams = currentTour
    ? randomizerService.calculateMaxPossibleTeams(currentTour.gameId, roleCounts)
    : 0;

  const lockedTeams = existingTeams.filter((t) => t.isLocked);

  const executeShuffle = () => {
    if (!currentTour) return;
    setIsShuffling(true);

    setTimeout(() => {
      const res = randomizerService.generateRandomTeams({
        tournamentId: currentTour.id,
        gameId: currentTour.gameId,
        mode: currentTour.mode,
        format: currentTour.format,
        participants,
        existingTeams,
      });
      setRandomizeResult(res);
      setIsShuffling(false);

      if (res.success) {
        toast.success(`Đã phân chia ngẫu nhiên thành công ${res.teams.length} đội cân bằng!`);
      } else {
        toast.error(res.warnings[0] || 'Không thể chia đội do thiếu vị trí.');
      }
    }, 600);
  };

  const handleStartShuffleClick = () => {
    if (!currentTour) return;
    if (existingTeams.length > 0 && lockedTeams.length < existingTeams.length) {
      setShowRerollConfirm(true);
    } else {
      executeShuffle();
    }
  };

  const handleCommitTeams = async () => {
    if (!currentTour || !randomizeResult?.teams.length) return;
    try {
      await teamService.saveTeams(currentTour.id, randomizeResult.teams);
      toast.success(
        `Đã lưu chính thức ${randomizeResult.teams.length} đội tuyển vào giải "${currentTour.name}"!`
      );
      loadTournamentData(currentTour.id);
    } catch {
      toast.error('Lỗi khi lưu đội hình vào giải đấu');
    }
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
            <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 text-white flex items-center justify-center shadow-xs">
              <Shuffle className="w-4 h-4" />
            </span>
            Studio Bốc Thăm & Phân Chia Đội Ngẫu Nhiên
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Thuật toán bốc thăm cân bằng vai trò chiến thuật. Bảo toàn 100% các đội đã khóa sổ.
          </p>
        </div>

        {/* Custom Select: Tournament Selector */}
        <div className="w-full sm:w-72">
          <Select
            value={selectedTourId}
            onChange={setSelectedTourId}
            options={tournamentOptions}
            size="md"
          />
        </div>
      </div>

      {/* Tournament Info Banner */}
      {currentTour && (
        <Card
          variant="glass"
          className="p-4.5 border-indigo-100/80 bg-gradient-to-r from-white/95 via-indigo-50/25 to-purple-50/20 backdrop-blur-xl shadow-xs"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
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
                  <h3 className="text-sm font-bold text-slate-900">{currentTour.name}</h3>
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
                      : 'Liên Quân Mobile (Team 5)'}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Cơ cấu đội chuẩn:{' '}
                  <strong className="text-slate-700">
                    {currentTour.gameId === 'free_fire'
                      ? 'Squad 4 người (Rusher, Sniper, Support, Bomber)'
                      : 'Team 5 người (Caesar, Rừng, Mid, Dragon, Support)'}
                  </strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs bg-white/70 backdrop-blur-md px-3.5 py-2 rounded-xl border border-indigo-100/70 text-slate-600 shadow-2xs">
              <div>
                Ứng viên đăng ký:{' '}
                <strong className="text-indigo-900 font-black">{participants.length}</strong>
              </div>
              <div className="w-px h-4 bg-indigo-100" />
              <div>
                Đội hiện có:{' '}
                <strong className="text-slate-900 font-black">{existingTeams.length}</strong>
                {lockedTeams.length > 0 && (
                  <span className="text-amber-600 font-bold ml-1">
                    ({lockedTeams.length} đã khóa)
                  </span>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Role Balance Breakdown Card with Neon Mists */}
      <Card
        variant="glass"
        className="border-indigo-100/80 bg-gradient-to-br from-white/95 via-white/90 to-indigo-50/20 backdrop-blur-xl shadow-xs overflow-hidden"
      >
        <CardHeader className="p-4.5 pb-3.5 border-b border-indigo-100/60 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-indigo-50/50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <Users className="w-4 h-4 text-indigo-600" />
              Cơ Cấu Số Lượng Tuyển Thủ Theo Vị Trí ({game?.name})
            </CardTitle>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Tổng số ứng viên hợp lệ đã xác thực: <strong className="text-slate-800">{participants.length}</strong> người
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-indigo-600/80 block uppercase font-black tracking-wider">
              Khả năng ghép tối đa
            </span>
            <span className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-600 tabular-nums">
              {maxTeams} Đội hoàn chỉnh
            </span>
          </div>
        </CardHeader>

        <CardContent className="p-4.5 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3.5">
            {game?.roles.map((r) => {
              const count = roleCounts[r.key] || 0;
              return (
                <div
                  key={r.key}
                  className={`p-3.5 rounded-2xl border transition-all duration-200 ${
                    count === 0
                      ? 'bg-gradient-to-br from-rose-50/90 to-pink-50/70 border-rose-200/90 shadow-2xs'
                      : 'bg-gradient-to-br from-white/95 via-white/90 to-indigo-50/30 border-indigo-100/80 shadow-2xs hover:shadow-md hover:border-indigo-200 hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-slate-800">{r.name}</span>
                    <span
                      className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider"
                      style={{
                        backgroundColor: r.badgeBg,
                        color: r.color,
                        border: `1px solid ${r.badgeBorder}`,
                      }}
                    >
                      {r.key}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between mt-2 pt-1 border-t border-slate-100/80">
                    <span className="text-2xl font-black text-slate-900 tabular-nums">
                      {count}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">Tuyển thủ</span>
                  </div>
                </div>
              );
            })}
          </div>

          {maxTeams === 0 && participants.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50/90 via-orange-50/60 to-amber-50/90 border border-amber-200/80 flex items-start gap-3 text-xs text-amber-900 shadow-2xs">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Cảnh báo phân bổ vai trò:</strong> Chưa có đủ tất cả các vị trí bắt buộc để tạo ít nhất 1 đội hình chuẩn. Vui lòng thêm ứng viên ở vai trò còn thiếu để hệ thống có thể chia đội.
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Bar with ONLY ONE RANDOMIZER BUTTON */}
      <Card
        variant="glass"
        className="p-4.5 border-indigo-200/80 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 backdrop-blur-xl shadow-xs"
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="text-xs font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              Tiến hành bốc thăm phân chia đội
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Thuật toán xáo trộn ngẫu nhiên từng nhóm vai trò chiến thuật đảm bảo tính công bằng cao nhất.
              {lockedTeams.length > 0 && (
                <span className="text-amber-600 font-bold ml-1">
                  ({lockedTeams.length} đội đang khóa được bảo toàn nguyên vẹn).
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            {/* THE SINGLE DEDUPLICATED RANDOMIZER TRIGGER BUTTON */}
            <Button
              variant="aurora"
              size="md"
              onClick={handleStartShuffleClick}
              disabled={isShuffling || (maxTeams === 0 && lockedTeams.length === 0)}
              className="text-xs font-bold shadow-md shadow-indigo-500/20"
            >
              <Shuffle className={`w-4 h-4 ${isShuffling ? 'animate-spin' : ''}`} />
              {isShuffling
                ? 'Đang xáo trộn...'
                : randomizeResult
                ? 'Bốc thăm lại (Re-roll)'
                : 'Bắt đầu bốc thăm ngẫu nhiên'}
            </Button>

            {randomizeResult && randomizeResult.teams.length > 0 && (
              <Button
                variant="secondary"
                size="md"
                onClick={handleCommitTeams}
                className="text-xs font-bold text-emerald-700 bg-emerald-50/90 border-emerald-300 hover:bg-emerald-100 shadow-xs"
              >
                <Check className="w-4 h-4 text-emerald-600" />
                Lưu đội hình vào giải
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Results Preview Grid */}
      {randomizeResult && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold text-slate-900">
                Kết quả bốc thăm: {randomizeResult.teams.length} Đội tuyển
              </span>
              <Badge variant="outline" className="border-indigo-200 text-indigo-700 bg-indigo-50/50">
                Bản xem trước chưa lưu
              </Badge>
            </div>

            {randomizeResult.waitlistedParticipants.length > 0 && (
              <span className="text-xs text-amber-800 font-semibold bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-1 rounded-xl border border-amber-200/80 shadow-2xs">
                Dư {randomizeResult.waitlistedParticipants.length} tuyển thủ vào danh sách dự bị
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {randomizeResult.teams.map((team, idx) => (
              <Card
                key={team.id}
                variant="glass"
                className={`border-indigo-100/80 backdrop-blur-xl shadow-xs transition-all hover:shadow-md ${
                  team.isLocked
                    ? 'ring-1 ring-amber-400 bg-gradient-to-br from-amber-50/40 via-white/95 to-amber-50/20'
                    : 'bg-gradient-to-br from-white/95 via-white/90 to-indigo-50/25'
                }`}
              >
                <div className="p-3.5 border-b border-indigo-100/60 bg-gradient-to-r from-indigo-50/30 to-purple-50/20 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center text-xs font-black font-mono shadow-xs">
                      #{idx + 1}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      {team.name}
                      {team.isLocked && <Lock className="w-3 h-3 text-amber-500" />}
                    </h4>
                  </div>
                  <Badge variant={team.isLocked ? 'warning' : 'default'}>
                    {team.isLocked ? 'Đã khóa' : 'Mới ghép'}
                  </Badge>
                </div>

                <div className="p-3.5 space-y-1.5">
                  {team.members.map((m, mIdx) => {
                    const role = currentTour ? getRoleMeta(currentTour.gameId, m.position) : null;
                    return (
                      <div
                        key={mIdx}
                        className="flex items-center justify-between p-2 rounded-xl bg-white/85 backdrop-blur-xs border border-indigo-50/80 hover:border-indigo-100 hover:bg-white text-xs transition-all shadow-2xs"
                      >
                        <span className="font-semibold text-slate-800 truncate mr-2">
                          {m.fullName}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0"
                          style={{
                            backgroundColor: role?.badgeBg || '#F1F5F9',
                            color: role?.color || '#334155',
                            border: `1px solid ${role?.badgeBorder || '#E2E8F0'}`,
                          }}
                        >
                          {role?.name || m.position}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Confirmation Dialog Before Re-Rolling */}
      <ConfirmDialog
        isOpen={showRerollConfirm}
        onClose={() => setShowRerollConfirm(false)}
        onConfirm={() => {
          setShowRerollConfirm(false);
          executeShuffle();
        }}
        title="Xác nhận bốc thăm lại (Re-roll)"
        description={`Giải đấu này hiện đã có ${existingTeams.length} đội tuyển${
          lockedTeams.length > 0 ? ` (trong đó ${lockedTeams.length} đội đã khóa sẽ được giữ nguyên)` : ''
        }. Bạn có chắc chắn muốn bốc thăm lại danh sách các đội chưa khóa?`}
        confirmText="Tiến hành bốc lại"
        variant="warning"
      />
    </div>
  );
}
