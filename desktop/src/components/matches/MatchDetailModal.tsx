import React, { useState, useEffect } from 'react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, MapSelect } from '@/components/ui/select';
import { MatchStatusBadge, MATCH_STATUS_OPTIONS } from './MatchStatusBadge';
import {
  BattleRoyaleMatch,
  Match,
  MatchStatus,
  Team,
  FREE_FIRE_PLACEMENT_POINTS,
} from '@/types';
import {
  getMapById,
  getDefaultMapForGame,
  FREE_FIRE_MAPS,
  FREE_FIRE_MAP_LIST,
  FreeFireMapId,
} from '@/constants/maps';
import { matchService } from '@/services/matchService';
import { battleRoyaleService } from '@/services/battleRoyaleService';
import { formatDateTime } from '@/lib/utils';
import {
  Trophy,
  Swords,
  Edit2,
  Calendar,
  Compass,
  Clock,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Layers,
} from 'lucide-react';
import { toast } from 'sonner';

export interface MatchDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  matchType: 'battle_royale' | 'versus';
  match: BattleRoyaleMatch | Match | null;
  gameId?: 'free_fire' | 'lien_quan';
  tournamentName?: string;
  teams?: Team[];
  onUpdated?: () => void;
}

export function MatchDetailModal({
  isOpen,
  onClose,
  matchType,
  match,
  gameId = 'free_fire',
  tournamentName,
  teams = [],
  onUpdated,
}: MatchDetailModalProps) {
  const [activeView, setActiveView] = useState<'view' | 'edit_info' | 'enter_scores'>('view');

  // Edit Info States
  const [editMapId, setEditMapId] = useState<FreeFireMapId>('kalahari');
  const [editStatus, setEditStatus] = useState<MatchStatus>('SCHEDULED');
  const [editScheduledTime, setEditScheduledTime] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editStageName, setEditStageName] = useState('');
  const [editBrName, setEditBrName] = useState('');
  const [editBrStage, setEditBrStage] = useState<'GROUP' | 'FINALS'>('GROUP');

  // Enter Score States (Versus)
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [versusScoreStatus, setVersusScoreStatus] = useState<MatchStatus>('COMPLETED');
  const [versusScoreNotes, setVersusScoreNotes] = useState('');

  // Enter Results States (Battle Royale)
  const [brResultsInput, setBrResultsInput] = useState<
    Array<{ teamId: string; teamName: string; placementRank: number; killCount: number }>
  >([]);

  // Reset form when modal opens or match changes
  useEffect(() => {
    if (!match) return;

    setActiveView('view');

    const rawMapId = (match.mapId as FreeFireMapId) || 'kalahari';
    setEditMapId(rawMapId);
    setEditStatus(match.status);
    setEditScheduledTime(match.scheduledTime ? match.scheduledTime.slice(0, 16) : '');
    setEditNotes(match.notes || '');

    if (matchType === 'versus') {
      const vsMatch = match as Match;
      setEditStageName(vsMatch.stageName || 'Vòng Bảng');
      setScoreA(vsMatch.scoreA || 0);
      setScoreB(vsMatch.scoreB || 0);
      setVersusScoreStatus(vsMatch.status === 'SCHEDULED' ? 'COMPLETED' : vsMatch.status);
      setVersusScoreNotes(vsMatch.notes || '');
    } else {
      const brMatch = match as BattleRoyaleMatch;
      setEditBrName(brMatch.name);
      setEditBrStage(brMatch.stage);

      if (brMatch.teamResults && brMatch.teamResults.length > 0) {
        setBrResultsInput(
          brMatch.teamResults.map((r) => ({
            teamId: r.teamId,
            teamName: r.teamName,
            placementRank: r.placementRank,
            killCount: r.killCount,
          }))
        );
      } else {
        const tourTeams = teams.filter((t) => t.tournamentId === brMatch.tournamentId);
        setBrResultsInput(
          tourTeams.map((t, idx) => ({
            teamId: t.id,
            teamName: t.name,
            placementRank: idx + 1,
            killCount: 0,
          }))
        );
      }
    }
  }, [match, matchType, teams, isOpen]);

  if (!match) return null;

  const isFreeFire = gameId === 'free_fire';
  const resolvedMap = isFreeFire
    ? (() => {
        const nameLower = ((match as any).name || '').toLowerCase();
        // Check if match name explicitly mentions a map
        for (const m of FREE_FIRE_MAP_LIST) {
          if (
            nameLower.includes(m.name.toLowerCase()) ||
            nameLower.includes(m.internationalName.toLowerCase())
          ) {
            return m;
          }
        }
        if (match.mapId && getMapById(match.mapId)) {
          return getMapById(match.mapId);
        }
        return (
          getDefaultMapForGame(
            matchType === 'versus'
              ? (match as Match).matchNumber
              : (match as BattleRoyaleMatch).matchNumber
          ) || FREE_FIRE_MAPS.kalahari
        );
      })()
    : undefined;

  // --- SAVE EDIT INFO ---
  const handleSaveEditInfo = async () => {
    try {
      if (matchType === 'versus') {
        await matchService.updateMatch(match.id, {
          mapId: isFreeFire ? editMapId : undefined,
          status: editStatus,
          scheduledTime: editScheduledTime ? new Date(editScheduledTime).toISOString() : undefined,
          stageName: editStageName,
          notes: editNotes,
        });
        toast.success('Đã cập nhật thông tin trận đấu thành công!');
      } else {
        await battleRoyaleService.updateMatchDetails(match.id, {
          name: editBrName,
          mapId: editMapId,
          stage: editBrStage,
          status: editStatus as 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED',
          scheduledTime: editScheduledTime ? new Date(editScheduledTime).toISOString() : undefined,
          notes: editNotes,
        });
        toast.success('Đã cập nhật thông tin trận Sinh tồn thành công!');
      }
      setActiveView('view');
      onUpdated?.();
    } catch (err: any) {
      toast.error(err.message || 'Lỗi khi cập nhật thông tin trận đấu');
    }
  };

  // --- SAVE VERSUS SCORE ---
  const handleSaveVersusScore = async () => {
    try {
      await matchService.updateMatch(match.id, {
        scoreA,
        scoreB,
        status: versusScoreStatus,
        notes: versusScoreNotes,
        mapId: isFreeFire ? editMapId : undefined,
      });
      toast.success('Đã cập nhật tỷ số trận đấu thành công!');
      setActiveView('view');
      onUpdated?.();
    } catch (err: any) {
      toast.error(err.message || 'Lỗi khi lưu tỷ số');
    }
  };

  // --- SAVE BATTLE ROYALE RESULTS ---
  const handleSaveBrResults = async () => {
    try {
      if (editMapId && editMapId !== match.mapId) {
        await battleRoyaleService.updateMatchMap(match.id, editMapId);
      }
      await battleRoyaleService.saveMatchResults(match.id, brResultsInput);
      toast.success('Đã cập nhật kết quả trận Sinh tồn thành công!');
      setActiveView('view');
      onUpdated?.();
    } catch (err: any) {
      toast.error(err.message || 'Lỗi khi lưu kết quả Sinh tồn');
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="4xl"
      className="p-0 overflow-hidden max-w-4xl w-full"
    >
      {/* -------------------------------------------------------------
          VIEW 1: DETAILS OVERVIEW (DEFAULT)
         ------------------------------------------------------------- */}
      {activeView === 'view' && (
        <div className="flex flex-col max-h-[85vh]">
          {/* Header Banner */}
          <div className="relative p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shrink-0">
            {/* Background Map glow if Free Fire */}
            {resolvedMap && (
              <div
                className="absolute inset-0 bg-cover bg-center opacity-25 pointer-events-none"
                style={{ backgroundImage: `url(${resolvedMap.thumbnail})` }}
              />
            )}
            <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="space-y-2 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {tournamentName && (
                    <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                      {tournamentName}
                    </span>
                  )}
                  <span className="text-slate-500">•</span>
                  <span className="text-xs font-medium text-slate-300">
                    {matchType === 'battle_royale'
                      ? 'Free Fire Sinh Tồn (12 Đội)'
                      : gameId === 'free_fire'
                      ? 'Free Fire Tử Chiến (4v4)'
                      : 'Liên Quân Mobile (5v5)'}
                  </span>
                </div>

                <h3 className="text-xl font-black text-white tracking-tight truncate">
                  {matchType === 'battle_royale'
                    ? (match as BattleRoyaleMatch).name
                    : `${(match as Match).teamAName} vs ${(match as Match).teamBName}`}
                </h3>

                <div className="flex items-center gap-3 flex-wrap pt-0.5">
                  <MatchStatusBadge status={match.status} />

                  <span className="text-xs text-slate-300 flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    {formatDateTime(match.scheduledTime)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-6 overflow-y-auto space-y-5 flex-1">
            {/* Map Preview Card for Free Fire */}
            {resolvedMap && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50/90 via-orange-50/60 to-amber-50/90 border border-orange-200/90 shadow-2xs flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <img
                    src={resolvedMap.thumbnail}
                    alt={resolvedMap.name}
                    className="w-24 h-16 rounded-xl object-cover shadow-xs border border-orange-300 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm text-slate-900">
                        {resolvedMap.name}
                      </span>
                      <span className="text-[10px] font-bold text-orange-700 bg-orange-100/90 border border-orange-200 px-2 py-0.5 rounded-md font-mono uppercase">
                        {resolvedMap.internationalName}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {resolvedMap.description}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0 border-l border-orange-200/80 pl-4">
                  <span className="text-[10px] font-bold text-orange-600 block uppercase tracking-wider">
                    Bản đồ thi đấu
                  </span>
                  <span className="text-xs font-black text-slate-800">Free Fire Chuẩn</span>
                </div>
              </div>
            )}

            {/* Meta Information Grid */}
            <div className="grid grid-cols-3 gap-3 p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/90 text-xs shadow-2xs">
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">
                  Giai đoạn
                </span>
                <span className="font-bold text-slate-800 text-xs">
                  {matchType === 'battle_royale'
                    ? (match as BattleRoyaleMatch).stage === 'GROUP'
                      ? 'Vòng Bảng'
                      : 'Vòng Chung Kết'
                    : (match as Match).stageName || 'Vòng Bảng'}
                </span>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">
                  Thể thức
                </span>
                <span className="font-bold text-slate-800 text-xs">
                  {matchType === 'battle_royale'
                    ? 'Lobby 12 Đội • Top 1-12'
                    : `BO${(match as Match).bestOf || 3} • Đối kháng trực tiếp`}
                </span>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">
                  Trạng thái
                </span>
                <span className="font-bold text-slate-800 text-xs">
                  {match.status === 'COMPLETED'
                    ? 'Đã thi đấu'
                    : match.status === 'IN_PROGRESS'
                    ? 'Đang thi đấu'
                    : 'Chưa thi đấu'}
                </span>
              </div>
            </div>

            {/* RESULTS SECTION: VERSUS MATCH */}
            {matchType === 'versus' && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
                  <Swords className="w-3.5 h-3.5 text-indigo-600" />
                  Kết Quả Đối Đầu
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Team A Card */}
                  <div
                    className={`p-5 rounded-2xl border transition-all ${
                      match.status === 'COMPLETED' && (match as Match).winnerTeamId === (match as Match).teamAId
                        ? 'bg-gradient-to-br from-emerald-50 to-teal-50/60 border-emerald-300 shadow-xs'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-black text-slate-900 truncate">
                        {(match as Match).teamAName}
                      </span>
                      {match.status === 'COMPLETED' &&
                        (match as Match).winnerTeamId === (match as Match).teamAId && (
                          <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-2xs">
                            <Trophy className="w-3.5 h-3.5 text-amber-500" /> Thắng trận
                          </span>
                        )}
                    </div>
                    <div className="text-4xl font-black font-mono text-slate-900 mt-3 tabular-nums">
                      {(match as Match).scoreA}
                    </div>
                  </div>

                  {/* Team B Card */}
                  <div
                    className={`p-5 rounded-2xl border transition-all ${
                      match.status === 'COMPLETED' && (match as Match).winnerTeamId === (match as Match).teamBId
                        ? 'bg-gradient-to-br from-emerald-50 to-teal-50/60 border-emerald-300 shadow-xs'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-black text-slate-900 truncate">
                        {(match as Match).teamBName}
                      </span>
                      {match.status === 'COMPLETED' &&
                        (match as Match).winnerTeamId === (match as Match).teamBId && (
                          <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-2xs">
                            <Trophy className="w-3.5 h-3.5 text-amber-500" /> Thắng trận
                          </span>
                        )}
                    </div>
                    <div className="text-4xl font-black font-mono text-slate-900 mt-3 tabular-nums">
                      {(match as Match).scoreB}
                    </div>
                  </div>
                </div>

                {match.notes && (
                  <p className="text-xs text-slate-500 italic p-3 rounded-xl bg-slate-50 border border-slate-200">
                    Ghi chú: {match.notes}
                  </p>
                )}
              </div>
            )}

            {/* RESULTS SECTION: BATTLE ROYALE MATCH */}
            {matchType === 'battle_royale' && (
              <div className="space-y-3.5">
                <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  Bảng Điểm Thứ Hạng & Kill (12 Đội)
                </h4>

                {(match as BattleRoyaleMatch).teamResults &&
                (match as BattleRoyaleMatch).teamResults.length > 0 ? (
                  <div className="space-y-3.5">
                    {/* Booyah Card */}
                    {(() => {
                      const booyah = (match as BattleRoyaleMatch).teamResults.find((r) => r.isBooyah);
                      if (!booyah) return null;
                      return (
                        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-100 via-amber-50 to-orange-100 border border-amber-300 shadow-2xs flex items-center justify-between">
                          <div className="flex items-center gap-3.5">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 text-amber-950 flex items-center justify-center shadow-xs">
                              <Trophy className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="text-[10px] font-black text-amber-800 uppercase tracking-wider block">
                                👑 BOOYAH (Top 1)
                              </span>
                              <span className="text-sm font-black text-amber-950">
                                {booyah.teamName}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-black text-amber-950 block">
                              {booyah.totalPoints} Điểm tổng
                            </span>
                            <span className="text-[11px] text-amber-800 font-bold block">
                              {booyah.killCount} Kills • 12đ Hạng
                            </span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Table of 12 Teams */}
                    <div className="max-h-[48vh] overflow-y-auto rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50/90 backdrop-blur-xs text-slate-700 font-black uppercase text-[10px] tracking-wider sticky top-0 z-10 border-b border-slate-200">
                          <tr>
                            <th className="py-3 px-4 w-20 text-center">Top</th>
                            <th className="py-3 px-4 min-w-[280px]">Tên Đội Tuyển</th>
                            <th className="py-3 px-4 w-28 text-center">Số Kills</th>
                            <th className="py-3 px-4 w-32 text-center">Điểm Hạng</th>
                            <th className="py-3 px-4 w-32 text-right">Tổng Điểm</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {(match as BattleRoyaleMatch).teamResults.map((row) => (
                            <tr
                              key={row.teamId}
                              className={row.isBooyah ? 'bg-amber-50/60 font-bold' : 'hover:bg-slate-50/80 transition-colors'}
                            >
                              <td className="py-3 px-4 text-center">
                                {row.placementRank === 1 ? (
                                  <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-amber-400 to-amber-300 text-amber-950 inline-flex items-center justify-center text-xs font-black shadow-xs">
                                    1
                                  </span>
                                ) : row.placementRank === 2 ? (
                                  <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-800 inline-flex items-center justify-center text-xs font-bold shadow-2xs">
                                    2
                                  </span>
                                ) : row.placementRank === 3 ? (
                                  <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-900 border border-amber-300 inline-flex items-center justify-center text-xs font-bold shadow-2xs">
                                    3
                                  </span>
                                ) : (
                                  <span className="font-mono text-slate-500 font-bold text-xs">
                                    #{row.placementRank}
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap text-xs">
                                {row.teamName}
                              </td>
                              <td className="py-3 px-4 text-center font-mono font-bold text-slate-700 text-xs">
                                {row.killCount} kill{row.killCount !== 1 ? 's' : ''}
                              </td>
                              <td className="py-3 px-4 text-center font-mono font-bold text-slate-600 text-xs">
                                {row.placementPoints} đ
                              </td>
                              <td className="py-3 px-4 text-right font-mono font-black text-orange-600 text-sm">
                                {row.totalPoints} đ
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500 space-y-1">
                    <p className="font-semibold text-slate-700">
                      Trận đấu chưa có dữ liệu kết quả thi đấu.
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Bấm vào nút <strong>Cập nhật điểm</strong> bên dưới để ghi nhận thứ hạng và số kill của 12 đội.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Action Buttons */}
          <div className="p-4 px-6 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between gap-2 shrink-0">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Đóng
            </Button>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setActiveView('edit_info')}
                className="text-xs font-bold gap-1.5"
              >
                <Edit2 className="w-3.5 h-3.5 text-indigo-600" />
                Chỉnh sửa trận đấu
              </Button>

              <Button
                variant="aurora"
                size="sm"
                onClick={() => setActiveView('enter_scores')}
                className="text-xs font-bold gap-1.5"
              >
                <Trophy className="w-3.5 h-3.5" />
                Cập nhật điểm
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          VIEW 2: EDIT MATCH INFO (MAP SELECT, STAGE, SCHEDULE, STATUS)
         ------------------------------------------------------------- */}
      {activeView === 'edit_info' && (
        <div className="flex flex-col max-h-[85vh]">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveView('view')}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                title="Quay lại chi tiết"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Chỉnh Sửa Thông Tin Trận Đấu
                </h3>
                <p className="text-xs text-slate-500">
                  Thay đổi bản đồ thi đấu, thời gian, giai đoạn và trạng thái trận
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 overflow-y-auto space-y-4 flex-1">
            {/* Map Select for Free Fire (Both BR and Clash Squad) */}
            {isFreeFire && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-orange-50/80 via-amber-50/50 to-orange-50/80 border border-orange-200/80 shadow-2xs">
                <MapSelect
                  label="Lựa chọn bản đồ thi đấu (*):"
                  value={editMapId}
                  onChange={(newMapId) => {
                    setEditMapId(newMapId);
                    if (matchType === 'battle_royale') {
                      const mData = getMapById(newMapId);
                      if (mData) {
                        setEditBrName(
                          `Trận ${(match as BattleRoyaleMatch).matchNumber} — ${mData.name} (${mData.internationalName})`
                        );
                      }
                    }
                  }}
                />
              </div>
            )}

            {matchType === 'battle_royale' ? (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tên trận đấu:
                  </label>
                  <Input
                    value={editBrName}
                    onChange={(e) => setEditBrName(e.target.value)}
                    placeholder="VD: Trận 1 — Sa Mạc (Kalahari)"
                  />
                </div>

                <div>
                  <Select
                    label="Giai đoạn thi đấu:"
                    value={editBrStage}
                    onChange={(val) => setEditBrStage(val as 'GROUP' | 'FINALS')}
                    options={[
                      { value: 'GROUP', label: 'Vòng Bảng (GROUP)' },
                      { value: 'FINALS', label: 'Vòng Chung Kết (FINALS)' },
                    ]}
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Giai đoạn / Nhánh đấu:
                </label>
                <Input
                  value={editStageName}
                  onChange={(e) => setEditStageName(e.target.value)}
                  placeholder="VD: Tứ Kết • Nhánh A"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                Thời gian thi đấu:
              </label>
              <Input
                type="datetime-local"
                value={editScheduledTime}
                onChange={(e) => setEditScheduledTime(e.target.value)}
              />
            </div>

            <div>
              <Select
                label="Trạng thái trận đấu:"
                value={editStatus}
                onChange={(val) => setEditStatus(val as MatchStatus)}
                options={MATCH_STATUS_OPTIONS}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ghi chú trận đấu:
              </label>
              <Input
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="VD: Thi đấu bo cuối căng thẳng..."
              />
            </div>
          </div>

          <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2 shrink-0">
            <Button variant="secondary" size="sm" onClick={() => setActiveView('view')}>
              Hủy
            </Button>
            <Button variant="aurora" size="sm" onClick={handleSaveEditInfo}>
              Lưu thay đổi
            </Button>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          VIEW 3: ENTER SCORES / RESULTS
         ------------------------------------------------------------- */}
      {activeView === 'enter_scores' && (
        <div className="flex flex-col max-h-[85vh]">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveView('view')}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                title="Quay lại chi tiết"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {matchType === 'versus'
                    ? 'Cập Nhật Tỷ Số Trận Đấu'
                    : 'Cập Nhật Kết Quả Sinh Tồn (12 Đội)'}
                </h3>
                <p className="text-xs text-slate-500">
                  {matchType === 'versus'
                    ? 'Nhập tỷ số ván đấu và xác nhận trạng thái trận đấu'
                    : 'Nhập thứ hạng từ Top 1-12 và số Kills cho mỗi đội. Điểm tự động tính toán'}
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 overflow-y-auto space-y-4 flex-1">
            {/* VERSUS SCORE ENTRY */}
            {matchType === 'versus' ? (
              <div className="space-y-4">
                {isFreeFire && (
                  <MapSelect
                    label="Bản đồ thi đấu trận này:"
                    value={editMapId}
                    onChange={setEditMapId}
                  />
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2 shadow-2xs">
                    <span className="text-xs font-bold text-slate-800 block truncate">
                      {(match as Match).teamAName}
                    </span>
                    <Input
                      type="number"
                      min={0}
                      value={scoreA}
                      onChange={(e) => setScoreA(parseInt(e.target.value) || 0)}
                      className="text-center font-black text-2xl h-12 bg-white"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2 shadow-2xs">
                    <span className="text-xs font-bold text-slate-800 block truncate">
                      {(match as Match).teamBName}
                    </span>
                    <Input
                      type="number"
                      min={0}
                      value={scoreB}
                      onChange={(e) => setScoreB(parseInt(e.target.value) || 0)}
                      className="text-center font-black text-2xl h-12 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <Select
                    label="Trạng thái trận đấu:"
                    value={versusScoreStatus}
                    onChange={(val) => setVersusScoreStatus(val as MatchStatus)}
                    options={MATCH_STATUS_OPTIONS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Ghi chú thêm:
                  </label>
                  <Input
                    value={versusScoreNotes}
                    onChange={(e) => setVersusScoreNotes(e.target.value)}
                    placeholder="VD: Trận đấu kéo dài 3 hiệp căng thẳng..."
                  />
                </div>
              </div>
            ) : (
              /* BATTLE ROYALE LOBBY ENTRY */
              <div className="space-y-4">
                <MapSelect
                  label="Bản đồ thi đấu trận này:"
                  value={editMapId}
                  onChange={setEditMapId}
                />

                <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 flex items-center justify-between">
                  <span>
                    <strong>Quy tắc điểm:</strong> Top 1: 12đ • Top 2: 9đ • Top 3: 8đ • Top 4: 7đ • Top 5: 6đ • Top 6: 5đ • Top 7: 4đ • Top 8: 3đ • Top 9: 2đ • Top 10: 1đ • Top 11-12: 0đ. <strong>1 Kill = 1đ</strong>.
                  </span>
                </div>

                <div className="max-h-[50vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-700 font-bold uppercase text-[10px] sticky top-0 z-10 border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 min-w-[260px]">Tên Đội Tuyển</th>
                        <th className="py-3 px-4 w-32 text-center">Thứ Hạng (1-12)</th>
                        <th className="py-3 px-4 w-32 text-center">Số Kills</th>
                        <th className="py-3 px-4 w-28 text-center">Điểm Hạng</th>
                        <th className="py-3 px-4 w-28 text-right">Tổng Điểm</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {brResultsInput.map((row, idx) => {
                        const placePts = FREE_FIRE_PLACEMENT_POINTS[row.placementRank] ?? 0;
                        const totPts = placePts + row.killCount * 1;
                        return (
                          <tr key={row.teamId} className="hover:bg-slate-50">
                            <td className="py-2.5 px-4 font-bold text-slate-900 whitespace-nowrap text-xs">
                              {row.teamName}
                            </td>
                            <td className="py-2.5 px-4 text-center">
                              <Input
                                type="number"
                                min={1}
                                max={12}
                                value={row.placementRank}
                                onChange={(e) => {
                                  const rank = parseInt(e.target.value) || 1;
                                  const updated = [...brResultsInput];
                                  updated[idx].placementRank = rank;
                                  setBrResultsInput(updated);
                                }}
                                className="text-center font-bold h-8 text-xs w-24 mx-auto"
                              />
                            </td>
                            <td className="py-2.5 px-4 text-center">
                              <Input
                                type="number"
                                min={0}
                                value={row.killCount}
                                onChange={(e) => {
                                  const kills = Math.max(0, parseInt(e.target.value) || 0);
                                  const updated = [...brResultsInput];
                                  updated[idx].killCount = kills;
                                  setBrResultsInput(updated);
                                }}
                                className="text-center font-bold h-8 text-xs w-24 mx-auto"
                              />
                            </td>
                            <td className="py-2.5 px-4 text-center font-mono font-semibold text-slate-700">
                              {placePts} đ
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-orange-600 text-sm">
                              {totPts} đ
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2 shrink-0">
            <Button variant="secondary" size="sm" onClick={() => setActiveView('view')}>
              Hủy
            </Button>
            <Button
              variant="aurora"
              size="sm"
              onClick={matchType === 'versus' ? handleSaveVersusScore : handleSaveBrResults}
            >
              {matchType === 'versus' ? 'Lưu tỷ số' : 'Lưu kết quả Lobby'}
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
