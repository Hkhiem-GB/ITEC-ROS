import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabItem } from '@/components/ui/tabs';
import { SearchInput, Input } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { tournamentService } from '@/services/tournamentService';
import { participantService } from '@/services/participantService';
import { teamService } from '@/services/teamService';
import { randomizerService, RandomizeResult } from '@/services/randomizerService';
import { battleRoyaleService } from '@/services/battleRoyaleService';
import { matchService } from '@/services/matchService';
import { standingsService } from '@/services/standingsService';
import { archiveService } from '@/services/archiveService';
import { getGameById, getRoleMeta, getGameLogos } from '@/constants/games';
import { FREE_FIRE_MAPS, getDefaultMapForGame, getMapById, FreeFireMapId } from '@/constants/maps';
import { Select, MapSelect, TeamSelect, PositionSelect } from '@/components/ui/select';
import { MatchStatusBadge } from '@/components/matches/MatchStatusBadge';
import { MatchDetailModal } from '@/components/matches/MatchDetailModal';
import {
  Tournament,
  Participant,
  Team,
  BattleRoyaleMatch,
  BattleRoyaleStandingRow,
  Match,
  StandingRow,
  MatchStatus,
  TournamentStatus,
  FREE_FIRE_PLACEMENT_POINTS,
} from '@/types';
import { formatDateTime } from '@/lib/utils';
import {
  Trophy,
  Users,
  Shield,
  Shuffle,
  Layers,
  Swords,
  BarChart3,
  Archive,
  Plus,
  RefreshCw,
  Lock,
  Unlock,
  AlertTriangle,
  FileSpreadsheet,
  Check,
  Edit2,
  Trash2,
  Link,
  Target,
  MapPin,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';

export function TournamentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Core Data
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  
  // Battle Royale Data (Free Fire Sinh tồn)
  const [brMatches, setBrMatches] = useState<BattleRoyaleMatch[]>([]);
  const [brStandings, setBrStandings] = useState<BattleRoyaleStandingRow[]>([]);

  // Versus Data (Free Fire Tử chiến & Liên Quân)
  const [versusMatches, setVersusMatches] = useState<Match[]>([]);
  const [versusStandings, setVersusStandings] = useState<StandingRow[]>([]);

  // Participants Search & Filters
  const [pSearch, setPSearch] = useState('');
  const [pRoleFilter, setPRoleFilter] = useState('ALL');

  // Edit Tournament Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editTargetTeams, setEditTargetTeams] = useState(12);
  const [editStatus, setEditStatus] = useState<TournamentStatus>('REGISTRATION');
  const [editFormsUrl, setEditFormsUrl] = useState('');

  // Google Forms Inline State
  const [inlineFormsUrl, setInlineFormsUrl] = useState('');
  const [isSyncingForms, setIsSyncingForms] = useState(false);
  const [isTestingForms, setIsTestingForms] = useState(false);

  // Manual Add / Edit Participant Modal State
  const [showAddParticipant, setShowAddParticipant] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newTeamId, setNewTeamId] = useState('');
  const [newPosition, setNewPosition] = useState('');

  const [editingParticipant, setEditingParticipant] = useState<Participant | null>(null);
  const [editPFullName, setEditPFullName] = useState('');
  const [editPTeamId, setEditPTeamId] = useState('');
  const [editPPosition, setEditPPosition] = useState('');

  // Randomizer State (SINGLE Clean Randomizer flow)
  const [randomizeResult, setRandomizeResult] = useState<RandomizeResult | null>(null);
  const [isShuffling, setIsShuffling] = useState(false);
  const [showReshuffleConfirm, setShowReshuffleConfirm] = useState(false);

  // Match Detail Modal (handles details view, edit info, and score entry)
  const [selectedDetailMatch, setSelectedDetailMatch] = useState<{
    type: 'battle_royale' | 'versus';
    match: BattleRoyaleMatch | Match;
  } | null>(null);

  // Create New Versus Match Modal (for Clash Squad & Liên Quân)
  const [isCreateVsModalOpen, setIsCreateVsModalOpen] = useState(false);
  const [newVsTeamAId, setNewVsTeamAId] = useState('');
  const [newVsTeamBId, setNewVsTeamBId] = useState('');
  const [newVsMapId, setNewVsMapId] = useState<FreeFireMapId>('kalahari');
  const [newVsStageName, setNewVsStageName] = useState('Tứ Kết');
  const [newVsGroupName, setNewVsGroupName] = useState('Nhánh A');
  const [newVsBestOf, setNewVsBestOf] = useState<1 | 3 | 5>(3);

  // Delete Tournament Confirm
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const loadData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const tour = await tournamentService.getTournamentById(id);
      if (!tour) {
        toast.error('Không tìm thấy giải đấu');
        navigate('/tournaments');
        return;
      }
      setTournament(tour);
      setInlineFormsUrl(tour.googleFormsUrl || '');

      const [pList, tList] = await Promise.all([
        participantService.getParticipants({ tournamentId: id }),
        teamService.getTeams(id),
      ]);
      setParticipants(pList);
      setTeams(tList);

      if (tour.mode === 'BATTLE_ROYALE') {
        const [mList, sList] = await Promise.all([
          battleRoyaleService.getMatches(id),
          battleRoyaleService.getStandings(id),
        ]);
        setBrMatches(mList);
        setBrStandings(sList);
        setSelectedDetailMatch((prev) =>
          prev && prev.type === 'battle_royale'
            ? { type: 'battle_royale', match: mList.find((m) => m.id === prev.match.id) || prev.match }
            : prev
        );
      } else {
        const [mList, sList] = await Promise.all([
          matchService.getMatches({ tournamentId: id }),
          standingsService.getStandings(id),
        ]);
        setVersusMatches(mList);
        setVersusStandings(sList);
        setSelectedDetailMatch((prev) =>
          prev && prev.type === 'versus'
            ? { type: 'versus', match: mList.find((m) => m.id === prev.match.id) || prev.match }
            : prev
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  if (loading || !tournament) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-[var(--accent-primary)] border-t-transparent animate-spin" />
          <span className="text-xs text-slate-500">Đang tải dữ liệu giải đấu...</span>
        </div>
      </div>
    );
  }

  const game = getGameById(tournament.gameId);
  const isBattleRoyale = tournament.mode === 'BATTLE_ROYALE';

  // Define Tabs depending on game and mode
  const tabs: TabItem[] = [
    { id: 'overview', label: 'Tổng quan', icon: <Trophy className="w-4 h-4" /> },
    {
      id: 'registration',
      label: 'Google Forms & Tuyển thủ',
      icon: <Users className="w-4 h-4" />,
      badge: participants.length,
    },
    {
      id: 'teams',
      label: 'Quản lý đội hình',
      icon: <Shield className="w-4 h-4" />,
      badge: teams.length,
    },
    {
      id: 'randomizer',
      label: 'Bốc thăm chia đội',
      icon: <Shuffle className="w-4 h-4" />,
    },
    ...(isBattleRoyale
      ? [
          {
            id: 'brmatches',
            label: 'Trận đấu Sinh tồn',
            icon: <Target className="w-4 h-4" />,
            badge: brMatches.length,
          },
          {
            id: 'standings',
            label: 'Bảng xếp hạng Sinh tồn',
            icon: <BarChart3 className="w-4 h-4" />,
          },
        ]
      : [
          {
            id: 'stages',
            label: 'Giai đoạn giải đấu',
            icon: <Layers className="w-4 h-4" />,
          },
          {
            id: 'versusmatches',
            label: 'Lịch đấu & Tỷ số',
            icon: <Swords className="w-4 h-4" />,
            badge: versusMatches.length,
          },
          {
            id: 'standings',
            label: 'Bảng xếp hạng',
            icon: <BarChart3 className="w-4 h-4" />,
          },
        ]),
    { id: 'archive', label: 'Lưu trữ giải', icon: <Archive className="w-4 h-4" /> },
  ];

  // Filtered Participants
  const filteredParticipants = participants.filter((p) => {
    if (pRoleFilter !== 'ALL' && p.position.toUpperCase() !== pRoleFilter.toUpperCase()) {
      return false;
    }
    if (pSearch) {
      const q = pSearch.toLowerCase();
      return p.fullName.toLowerCase().includes(q) || p.position.toLowerCase().includes(q);
    }
    return true;
  });

  // Handle Edit Tournament Modal open
  const handleOpenEditModal = () => {
    setEditName(tournament.name);
    setEditCode(tournament.code);
    setEditDesc(tournament.description || '');
    setEditTargetTeams(tournament.targetTeamCount);
    setEditStatus(tournament.status);
    setEditFormsUrl(tournament.googleFormsUrl || '');
    setShowEditModal(true);
  };

  const handleSaveTournamentEdit = async () => {
    try {
      await tournamentService.updateTournament(tournament.id, {
        name: editName.trim(),
        code: editCode.trim().toUpperCase(),
        description: editDesc.trim(),
        targetTeamCount: editTargetTeams,
        status: editStatus,
        googleFormsUrl: editFormsUrl.trim() || undefined,
      });
      toast.success('Đã cập nhật cấu hình giải đấu!');
      setShowEditModal(false);
      loadData();
    } catch {
      toast.error('Lỗi khi lưu cấu hình giải');
    }
  };

  // Google Forms Operations
  const handleSaveFormsUrl = async () => {
    try {
      await tournamentService.updateTournament(tournament.id, {
        googleFormsUrl: inlineFormsUrl.trim() || undefined,
      });
      toast.success('Đã lưu đường dẫn Google Forms của giải!');
      loadData();
    } catch {
      toast.error('Lỗi khi lưu link Google Forms');
    }
  };

  const handleTestFormsConnection = async () => {
    setIsTestingForms(true);
    try {
      const res = await tournamentService.testGoogleFormsConnection(tournament.id);
      if (res.success) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
      loadData();
    } finally {
      setIsTestingForms(false);
    }
  };

  const handleSyncForms = async () => {
    setIsSyncingForms(true);
    try {
      const res = await tournamentService.syncGoogleForms(tournament.id);
      toast.success(`Đồng bộ Google Forms thành công! Đã nạp ${res.newCount} người đăng ký mới.`);
      loadData();
    } catch {
      toast.error('Lỗi khi đồng bộ Google Forms');
    } finally {
      setIsSyncingForms(false);
    }
  };

  // Manual Add / Edit Participant
  const handleAddParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim() || !newPosition.trim()) {
      toast.error('Vui lòng nhập Họ tên và chọn Vị trí');
      return;
    }
    try {
      await participantService.addParticipant({
        tournamentId: tournament.id,
        fullName: newFullName.trim(),
        position: newPosition.trim().toUpperCase(),
        teamId: newTeamId || undefined,
      });
      toast.success(`Đã thêm tuyển thủ ${newFullName}`);
      setShowAddParticipant(false);
      setNewFullName('');
      setNewPosition('');
      setNewTeamId('');
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Không thể thêm tuyển thủ');
    }
  };

  const handleOpenEditParticipant = (p: Participant) => {
    setEditingParticipant(p);
    setEditPFullName(p.fullName);
    setEditPTeamId(p.teamId || '');
    setEditPPosition(p.position);
  };

  const handleSaveParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingParticipant) return;
    if (!editPFullName.trim() || !editPPosition.trim()) {
      toast.error('Vui lòng nhập Họ tên và Vị trí thi đấu');
      return;
    }
    try {
      await participantService.updateParticipant(editingParticipant.id, {
        fullName: editPFullName.trim(),
        position: editPPosition.trim().toUpperCase(),
        teamId: editPTeamId || undefined,
      });
      toast.success(`Đã cập nhật tuyển thủ ${editPFullName}`);
      setEditingParticipant(null);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Không thể cập nhật tuyển thủ');
    }
  };

  // Single Randomizer Action (No duplicate buttons!)
  const executeRandomize = () => {
    setIsShuffling(true);
    setTimeout(() => {
      const res = randomizerService.generateRandomTeams({
        tournamentId: tournament.id,
        gameId: tournament.gameId,
        mode: tournament.mode,
        format: tournament.format,
        participants,
        existingTeams: teams,
      });
      setRandomizeResult(res);
      setIsShuffling(false);
      setShowReshuffleConfirm(false);

      if (res.success) {
        toast.success(`Đã bốc thăm thành công ${res.teams.length} đội cân bằng vị trí!`);
      } else {
        toast.error(res.warnings[0] || 'Không thể chia đội.');
      }
    }, 600);
  };

  const handleStartRandomizeClick = () => {
    if (teams.length > 0 && !randomizeResult) {
      setShowReshuffleConfirm(true);
    } else {
      executeRandomize();
    }
  };

  const handleCommitRandomTeams = async () => {
    if (!randomizeResult?.teams.length) return;
    try {
      await teamService.saveTeams(tournament.id, randomizeResult.teams);
      toast.success(`Đã lưu ${randomizeResult.teams.length} đội tuyển chính thức vào giải đấu!`);
      loadData();
      setActiveTab('teams');
    } catch {
      toast.error('Không thể lưu danh sách đội');
    }
  };

  // Lock / Unlock Team
  const handleToggleLock = async (teamId: string) => {
    const isLocked = await teamService.toggleLockTeam(teamId);
    toast.success(isLocked ? 'Đã khóa đội hình' : 'Đã mở khóa đội hình');
    loadData();
  };

  // Open Match Details (View / Edit / Enter Scores via MatchDetailModal)
  const handleOpenBrDetail = (m: BattleRoyaleMatch) => {
    setSelectedDetailMatch({ type: 'battle_royale', match: m });
  };

  const handleOpenVersusDetail = (m: Match) => {
    setSelectedDetailMatch({ type: 'versus', match: m });
  };

  // Create Versus Match (for Clash Squad & Liên Quân)
  const isFreeFire = tournament?.gameId === 'free_fire';

  const handleOpenCreateVersusModal = () => {
    if (!tournament) return;
    if (teams.length < 2) {
      toast.error('Cần ít nhất 2 đội tuyển trong giải để tạo trận đối kháng!');
      return;
    }
    const nextGameNumber = versusMatches.length + 1;
    const defaultMap = getDefaultMapForGame(nextGameNumber) || FREE_FIRE_MAPS.kalahari;

    setNewVsTeamAId(teams[0].id);
    setNewVsTeamBId(teams[1].id);
    setNewVsMapId(defaultMap.id);
    setNewVsStageName('Tứ Kết');
    setNewVsGroupName('Nhánh A');
    setNewVsBestOf(3);
    setIsCreateVsModalOpen(true);
  };

  const handleCreateVersusMatch = async () => {
    if (!tournament) return;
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
        tournamentId: tournament.id,
        teamAId: teamA.id,
        teamBId: teamB.id,
        teamAName: teamA.name,
        teamBName: teamB.name,
        mapId: isFreeFire ? newVsMapId : undefined,
        stageName: newVsStageName,
        groupName: newVsGroupName,
        bestOf: newVsBestOf,
      });
      toast.success('Đã thêm trận đối kháng mới thành công!');
      setIsCreateVsModalOpen(false);
      loadData();
    } catch {
      toast.error('Lỗi khi tạo trận đối kháng');
    }
  };

  return (
    <div className="space-y-6">
      {/* Tournament Hero Header Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-500/12 via-purple-500/8 to-cyan-500/10 backdrop-blur-2xl border border-indigo-200/80 shadow-[0_8px_32px_-4px_rgba(99,102,241,0.08)] flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        {/* Soft Decorative Ambient Aura Inside Banner */}
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-gradient-to-bl from-cyan-400/20 via-indigo-400/15 to-transparent blur-2xl pointer-events-none" />
        <div className="flex items-center gap-4 relative z-10">
          <img
            src={getGameLogos(tournament.gameId).imgLogo}
            alt={tournament.gameId}
            className="w-16 h-16 rounded-2xl object-cover shrink-0 shadow-md shadow-indigo-500/15 border-2 border-white ring-2 ring-indigo-200/80"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-indigo-700 bg-white/90 px-2 py-0.5 rounded-md border border-indigo-200 shadow-2xs">
                {tournament.code}
              </span>
              <img
                src={getGameLogos(tournament.gameId).nameLogo}
                alt={game?.name || tournament.gameId}
                className="h-5 max-w-[120px] object-contain rounded bg-white/85 p-0.5 border border-indigo-100 shadow-2xs"
              />
              <Badge
                variant={
                  tournament.status === 'IN_PROGRESS'
                    ? 'warning'
                    : tournament.status === 'COMPLETED'
                    ? 'success'
                    : tournament.status === 'ARCHIVED'
                    ? 'default'
                    : 'info'
                }
              >
                {tournament.status}
              </Badge>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/80 text-indigo-700 border border-indigo-200 shadow-2xs">
                {isBattleRoyale
                  ? 'Sinh Tồn (Squad 4)'
                  : tournament.mode === 'CLASH_SQUAD'
                  ? 'Tử Chiến (4v4)'
                  : '5v5 MOBA'}
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight mt-1">
              {tournament.name}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
              <span className="font-bold text-slate-700">{game?.name}</span>
              <span>•</span>
              <span>{tournament.currentTeamCount}/{tournament.targetTeamCount} Đội</span>
              <span>•</span>
              <span>{participants.length} Tuyển thủ đăng ký</span>
              <span>•</span>
              <span>Bắt đầu: {formatDateTime(tournament.startDate)}</span>
            </div>
          </div>
        </div>

        {/* Top Header Actions */}
        <div className="flex items-center gap-2 self-start md:self-auto relative z-10">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleOpenEditModal}
            className="text-xs font-bold shadow-2xs"
          >
            <Edit2 className="w-3.5 h-3.5 text-indigo-600" />
            Chỉnh sửa giải
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setActiveTab('registration')}
            className="text-xs font-bold shadow-md shadow-indigo-500/20"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Đồng bộ Forms
          </Button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* =========================================================
          TAB: OVERVIEW
         ========================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Tuyển thủ đăng ký"
              value={participants.length}
              subtitle="100% Hồ sơ hợp lệ"
              icon={<Users className="w-5 h-5 text-indigo-600" />}
              colorScheme="indigo"
            />

            <StatCard
              title="Số đội hiện tại"
              value={`${teams.length} / ${tournament.targetTeamCount}`}
              subtitle={tournament.format === 'TEAM_4' ? 'Squad 4 người' : '5v5 tiêu chuẩn'}
              icon={<Shield className="w-5 h-5 text-purple-600" />}
              colorScheme="purple"
            />

            <StatCard
              title="Trận đấu"
              value={isBattleRoyale ? brMatches.length : versusMatches.length}
              subtitle={
                isBattleRoyale
                  ? `${brMatches.filter((m) => m.status === 'COMPLETED').length} trận đã có Booyah`
                  : `${versusMatches.filter((m) => m.status === 'COMPLETED').length} trận đã thi đấu`
              }
              icon={<Swords className="w-5 h-5 text-amber-500" />}
              colorScheme="coral"
            />

            <StatCard
              title="Google Forms riêng"
              value={tournament.googleFormsSyncStatus}
              subtitle={tournament.lastSyncedAt ? formatDateTime(tournament.lastSyncedAt) : 'Chưa đồng bộ'}
              icon={<FileSpreadsheet className="w-5 h-5 text-emerald-600" />}
              colorScheme="emerald"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Mode & Rules Breakdown */}
            <Card>
              <CardHeader className="py-4">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Shield className="w-4 h-4 text-indigo-600" />
                  Thể thức & Quy tắc ({game?.name})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-100/70 via-purple-50/60 to-cyan-50/50 border border-indigo-200/90 space-y-1.5 shadow-2xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">Chế độ thi đấu:</span>
                    <span className="font-bold text-indigo-600">
                      {isBattleRoyale
                        ? 'Sinh Tồn (Battle Royale)'
                        : tournament.mode === 'CLASH_SQUAD'
                        ? 'Tử Chiến (Clash Squad)'
                        : '5v5 MOBA Chuẩn'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {isBattleRoyale
                      ? 'Phòng thi đấu 12 đội Squad 4 người. Điểm xếp hạng = Điểm Hạng (Top 1=12đ, Top 2=9đ...) + Tổng Kill (1đ/kill). Thể thức cố định Vòng bảng và Chung kết.'
                      : tournament.mode === 'CLASH_SQUAD'
                      ? 'Đấu đối kháng 4v4 trực tiếp. Xác định thắng/thua theo từng hiệp đấu BO1, BO3, BO5 qua các giai đoạn Vòng bảng / Swiss / Playoffs.'
                      : 'Đấu trường 5v5 MOBA tiêu chuẩn với 5 vai trò chiến thuật. Thi đấu đối kháng theo nhánh đấu và tính điểm bảng.'}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-800">Cơ cấu vị trí bắt buộc ({tournament.format}):</span>
                  <div className="grid grid-cols-2 gap-2">
                    {game?.roles.map((r) => (
                      <div
                        key={r.key}
                        className="p-2.5 rounded-lg border border-slate-200 bg-white flex items-center justify-between shadow-2xs"
                      >
                        <span className="text-xs font-bold text-slate-800">{r.name}</span>
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold"
                          style={{
                            backgroundColor: r.badgeBg,
                            color: r.color,
                            border: `1px solid ${r.badgeBorder}`,
                          }}
                        >
                          1 người / Đội
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Google Forms Link Status Card */}
            <Card className="bg-gradient-to-r from-indigo-50/40 to-blue-50/30 border-indigo-100">
              <CardHeader className="py-4">
                <CardTitle className="text-sm flex items-center gap-2 text-indigo-950">
                  <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                  Đăng Ký & Đồng Bộ Google Forms Riêng
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-slate-700">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-800">Link biểu mẫu của giải:</label>
                  <div className="flex gap-2">
                    <Input
                      value={inlineFormsUrl}
                      onChange={(e) => setInlineFormsUrl(e.target.value)}
                      placeholder="https://docs.google.com/forms/d/e/.../viewform"
                      icon={<Link className="w-3.5 h-3.5 text-slate-400" />}
                    />
                    <Button variant="secondary" size="sm" onClick={handleSaveFormsUrl}>
                      Lưu link
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-indigo-200/50">
                  <span className="text-[11px] text-slate-600">
                    Trạng thái: <strong>{tournament.googleFormsSyncStatus}</strong>
                  </span>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setActiveTab('registration')}
                    className="text-xs font-bold"
                  >
                    Mở trang quản lý đăng ký →
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* =========================================================
          TAB: GOOGLE FORMS REGISTRATION & PARTICIPANTS
         ========================================================= */}
      {activeTab === 'registration' && (
        <div className="space-y-6">
          {/* Section: ĐĂNG KÝ VÀ ĐỒNG BỘ NGƯỜI CHƠI (Dedicated Section) */}
          <Card className="p-6 border border-indigo-200/80 bg-gradient-to-br from-white/95 via-indigo-50/30 to-purple-50/20 backdrop-blur-xl shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-indigo-100/70">
              <div>
                <h3 className="text-sm font-black text-slate-900 tracking-tight uppercase flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                  Đăng Ký Và Đồng Bộ Người Chơi
                </h3>
                <p className="text-xs text-slate-500">
                  Biểu mẫu Google Forms riêng biệt cho giải đấu: <strong>{tournament.name}</strong>
                </p>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    tournament.googleFormsSyncStatus === 'SYNCED'
                      ? 'success'
                      : tournament.googleFormsSyncStatus === 'CONFIGURED'
                      ? 'info'
                      : tournament.googleFormsSyncStatus === 'SYNCING'
                      ? 'warning'
                      : 'default'
                  }
                >
                  {tournament.googleFormsSyncStatus === 'SYNCED'
                    ? 'Đồng bộ thành công'
                    : tournament.googleFormsSyncStatus === 'CONFIGURED'
                    ? 'Đã cấu hình Form'
                    : tournament.googleFormsSyncStatus === 'SYNCING'
                    ? 'Đang đồng bộ...'
                    : 'Chưa cấu hình'}
                </Badge>
              </div>
            </div>

            {/* Google Forms URL input & Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              <div className="lg:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-slate-700">Google Forms URL</label>
                <div className="flex gap-2">
                  <Input
                    value={inlineFormsUrl}
                    onChange={(e) => setInlineFormsUrl(e.target.value)}
                    placeholder="https://docs.google.com/forms/d/e/.../viewform"
                    icon={<Link className="w-3.5 h-3.5 text-slate-400" />}
                  />
                  <Button variant="secondary" size="sm" onClick={handleSaveFormsUrl}>
                    Lưu link
                  </Button>
                </div>
              </div>

              <div className="flex items-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleTestFormsConnection}
                  isLoading={isTestingForms}
                  className="flex-1 text-xs"
                >
                  Kiểm tra kết nối
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSyncForms}
                  isLoading={isSyncingForms}
                  className="flex-1 text-xs font-bold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Đồng bộ ngay
                </Button>
              </div>
            </div>

            {/* Sync Meta Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-gradient-to-r from-indigo-100/70 via-purple-50/60 to-cyan-50/50 border border-indigo-200/90 text-xs shadow-2xs">
              <div>
                <span className="text-[10px] text-slate-500 block">Số người đăng ký</span>
                <span className="font-bold text-slate-900 text-sm tabular-nums">
                  {participants.length} Người
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Đồng bộ gần nhất</span>
                <span className="font-bold text-slate-800 text-xs">
                  {tournament.lastSyncedAt ? formatDateTime(tournament.lastSyncedAt) : 'Chưa có'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Cơ cấu thu thập</span>
                <span className="font-semibold text-emerald-700 text-xs">
                  Chỉ lấy Họ tên & Vị trí
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Bảo mật thông tin</span>
                <span className="font-semibold text-slate-600 text-xs">
                  Bỏ qua Mã SV & UID Game
                </span>
              </div>
            </div>
          </Card>

          {/* Participants Table Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="w-full sm:w-72">
              <SearchInput
                value={pSearch}
                onChange={(e) => setPSearch(e.target.value)}
                placeholder="Tìm họ tên, vị trí..."
              />
            </div>

            <div className="flex items-center gap-2">
              <Select
                value={pRoleFilter}
                onChange={(val) => setPRoleFilter(val)}
                options={[
                  { value: 'ALL', label: 'Tất cả vị trí' },
                  ...(game?.roles.map((r) => ({
                    value: r.key,
                    label: `${r.name} (${r.key})`,
                  })) ?? []),
                ]}
                className="w-48"
              />

              <Button
                variant="aurora"
                size="sm"
                onClick={() => {
                  setNewFullName('');
                  setNewPosition('');
                  setNewTeamId('');
                  setShowAddParticipant(true);
                }}
                className="font-bold text-xs"
              >
                <Plus className="w-4 h-4" />
                Thêm tuyển thủ
              </Button>
            </div>
          </div>

          {/* Table (Strictly NO studentId, NO gameUid!) */}
          <Card className="overflow-hidden glass-surface border border-indigo-100/80 shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gradient-to-r from-indigo-50/80 via-purple-50/50 to-indigo-50/80 border-b border-indigo-100/90 text-slate-700 uppercase font-bold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4 w-14 text-center">STT</th>
                    <th className="py-3 px-4">Họ và tên</th>
                    <th className="py-3 px-4">Vị trí thi đấu</th>
                    <th className="py-3 px-4">Đội hiện tại</th>
                    <th className="py-3 px-4">Trạng thái</th>
                    <th className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredParticipants.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        Chưa có người chơi nào trong danh sách đăng ký.
                      </td>
                    </tr>
                  ) : (
                    filteredParticipants.map((p, idx) => {
                      const role = getRoleMeta(tournament.gameId, p.position);
                      return (
                        <tr key={p.id} className="hover:bg-indigo-50/40 transition-colors">
                          <td className="py-3 px-4 text-center font-mono text-slate-400">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-900">{p.fullName}</td>
                          <td className="py-3 px-4">
                            <span
                              className="px-2 py-0.5 rounded text-[10px] font-bold"
                              style={{
                                backgroundColor: role?.badgeBg || '#F1F5F9',
                                color: role?.color || '#334155',
                                border: `1px solid ${role?.badgeBorder || '#E2E8F0'}`,
                              }}
                            >
                              {role?.name || p.position}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {p.teamName ? (
                              <span className="font-semibold text-slate-800">{p.teamName}</span>
                            ) : (
                              <span className="text-slate-400 italic">Chưa vào đội</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <Badge
                              variant={
                                p.registrationStatus === 'APPROVED'
                                  ? 'success'
                                  : p.registrationStatus === 'WAITLISTED'
                                  ? 'warning'
                                  : 'default'
                              }
                            >
                              {p.registrationStatus}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleOpenEditParticipant(p)}
                                className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                                title="Chỉnh sửa tuyển thủ"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={async () => {
                                  await participantService.deleteParticipant(p.id);
                                  toast.success(`Đã xóa tuyển thủ ${p.fullName}`);
                                  loadData();
                                }}
                                className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Xóa người chơi"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* =========================================================
          TAB: TEAMS MANAGEMENT
         ========================================================= */}
      {activeTab === 'teams' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Danh sách đội tuyển chính thức ({teams.length}/{tournament.targetTeamCount} Đội)
              </h3>
              <p className="text-xs text-slate-500">
                {tournament.format === 'TEAM_4'
                  ? 'Mỗi đội gồm đúng 4 thành viên (Tiên phong, Xạ thủ, Hỗ trợ, Bomber).'
                  : 'Mỗi đội gồm đúng 5 thành viên (Caesar, Rừng, Mid, Dragon, Trợ thủ).'}
              </p>
            </div>

            {/* SINGLE RANDOMIZER TRIGGER BUTTON (NO DUPLICATE BUTTONS) */}
            <Button
              variant="primary"
              size="sm"
              onClick={handleStartRandomizeClick}
              className="font-bold text-xs"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Bốc thăm ngẫu nhiên
            </Button>
          </div>

          {teams.length === 0 ? (
            <EmptyState
              icon={<Shield className="w-8 h-8 text-slate-400" />}
              title="Chưa có đội tuyển nào được thiết lập"
              description="Bấm 'Bốc thăm ngẫu nhiên' để hệ thống tự động phân chia người chơi theo các vị trí thi đấu."
              actionText="Tiến hành bốc thăm ngay"
              onAction={handleStartRandomizeClick}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teams.map((team) => (
                <Card
                  key={team.id}
                  className="flex flex-col justify-between hover:border-slate-300 transition-all shadow-xs"
                >
                  <CardHeader className="p-4 pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center font-bold text-xs text-indigo-700">
                        #{team.seedNumber || 1}
                      </div>
                      <h4 className="text-xs font-bold text-slate-900">{team.name}</h4>
                    </div>

                    <button
                      onClick={() => handleToggleLock(team.id)}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                        team.isLocked
                          ? 'bg-rose-50 border-rose-200 text-rose-600'
                          : 'bg-white/80 border-indigo-200 text-slate-600 hover:text-indigo-800 hover:bg-white'
                      }`}
                      title={team.isLocked ? 'Đội đã bị khóa đội hình' : 'Mở khóa đội hình'}
                    >
                      {team.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    </button>
                  </CardHeader>

                  <CardContent className="p-4 space-y-2">
                    <div className="space-y-1.5">
                      {team.members.map((m, idx) => {
                        const role = getRoleMeta(tournament.gameId, m.position);
                        return (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-2 rounded-xl bg-white/80 border border-indigo-100/80 text-xs shadow-2xs"
                          >
                            <span className="font-semibold text-slate-800 truncate mr-2">
                              {m.fullName}
                            </span>
                            <span
                              className="px-1.5 py-0.2 rounded text-[10px] font-bold shrink-0"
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

                    <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100">
                      <span>{team.members.length} Thành viên</span>
                      <span>{team.isLocked ? 'Đã khóa sổ' : 'Cho phép chỉnh sửa'}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================
          TAB: RANDOMIZER STUDIO (CLEAN SINGLE ACTION)
         ========================================================= */}
      {activeTab === 'randomizer' && (
        <div className="space-y-6">
          {/* Panel 1: Role statistics */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-600" />
                  Thống kê tuyển thủ theo vị trí thi đấu ({game?.name})
                </h3>
                <p className="text-xs text-slate-500">
                  {tournament.format === 'TEAM_4'
                    ? 'Free Fire quy chuẩn Squad 4: Mỗi đội bắt buộc 1 Tiên phong, 1 Xạ thủ, 1 Hỗ trợ, 1 Bomber.'
                    : 'Liên Quân 5v5 quy chuẩn: Mỗi đội bắt buộc 1 Caesar, 1 Rừng, 1 Mid, 1 Dragon, 1 Trợ thủ.'}
                </p>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-500 block">Số đội tạo được tối đa</span>
                <span className="text-lg font-black text-emerald-600 tabular-nums">
                  {randomizerService.calculateMaxPossibleTeams(
                    tournament.gameId,
                    randomizerService.analyzeRoleCounts(participants)
                  )}{' '}
                  Đội
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 pt-2">
              {game?.roles.map((r) => {
                const count = participants.filter(
                  (p) => p.position.toUpperCase() === r.key
                ).length;
                return (
                  <div
                    key={r.key}
                    className="p-3.5 rounded-2xl bg-gradient-to-br from-white/95 to-indigo-50/40 border border-indigo-100 space-y-1 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{r.name}</span>
                      <span
                        className="px-1.5 py-0.2 rounded text-[9px] font-bold"
                        style={{
                          backgroundColor: r.badgeBg,
                          color: r.color,
                        }}
                      >
                        {r.key}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between pt-1">
                      <span className="text-xl font-black text-slate-900 tabular-nums">
                        {count}
                      </span>
                      <span className="text-[10px] text-slate-500">Tuyển thủ</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Panel 2: Single Clean Randomizer Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
            <div>
              <h4 className="text-xs font-bold text-slate-900">
                Thuật toán bốc thăm ngẫu nhiên vị trí chiến thuật
              </h4>
              <p className="text-[11px] text-slate-500">
                Đội hình đã khóa (<Lock className="w-2.5 h-2.5 inline text-rose-500" />) sẽ được bảo lưu tuyệt đối, không bị xáo trộn.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="glow"
                size="md"
                onClick={handleStartRandomizeClick}
                isLoading={isShuffling}
                className="font-bold text-xs"
              >
                <Shuffle className="w-4 h-4" />
                {randomizeResult ? 'Bốc thăm lại (Re-roll)' : 'Bắt đầu chia đội'}
              </Button>

              {randomizeResult && randomizeResult.teams.length > 0 && (
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleCommitRandomTeams}
                  className="font-bold text-xs bg-emerald-600 hover:bg-emerald-700"
                >
                  <Check className="w-4 h-4" />
                  Xác nhận lưu vào giải
                </Button>
              )}
            </div>
          </div>

          {/* Panel 3: Results Preview */}
          {randomizeResult && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">
                  Xem trước kết quả bốc thăm ({randomizeResult.teams.length} Đội hình)
                </span>
                {randomizeResult.waitlistedParticipants.length > 0 && (
                  <span className="text-xs text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    Danh sách chờ: {randomizeResult.waitlistedParticipants.length} người chưa vào đội
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {randomizeResult.teams.map((team, idx) => (
                  <Card key={team.id} className="p-4 border-slate-200 bg-white shadow-xs">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                        <span className="w-5 h-5 rounded bg-indigo-50 text-indigo-700 flex items-center justify-center text-[10px] font-bold">
                          {idx + 1}
                        </span>
                        {team.name}
                      </h4>
                      <Badge variant="outline">Preview</Badge>
                    </div>

                    <div className="space-y-1.5">
                      {team.members.map((m, mIdx) => {
                        const role = getRoleMeta(tournament.gameId, m.position);
                        return (
                          <div
                            key={mIdx}
                            className="flex items-center justify-between p-2 rounded-xl bg-white/80 border border-indigo-100 text-xs shadow-2xs"
                          >
                            <span className="font-semibold text-slate-800">{m.fullName}</span>
                            <span
                              className="px-1.5 py-0.2 rounded text-[9px] font-bold"
                              style={{
                                backgroundColor: role?.badgeBg,
                                color: role?.color,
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
        </div>
      )}

      {/* =========================================================
          TAB: BATTLE ROYALE MATCHES (FREE FIRE SINH TỒN)
         ========================================================= */}
      {activeTab === 'brmatches' && isBattleRoyale && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Các trận đấu Sinh Tồn ({brMatches.length} Trận)
              </h3>
              <p className="text-xs text-slate-500">
                Phòng thi đấu 12 đội Squad. Bấm vào trận để nhập Thứ hạng Top 1-12 và số lượng Kill.
              </p>
            </div>

            <Button
              variant="aurora"
              size="sm"
              onClick={async () => {
                const nextGameIndex = brMatches.length + 1;
                const defaultMap = getDefaultMapForGame(nextGameIndex) || FREE_FIRE_MAPS.kalahari;
                await battleRoyaleService.createMatch({
                  tournamentId: tournament.id,
                  name: `Trận ${nextGameIndex} — ${defaultMap.name}`,
                  stage: 'GROUP',
                  mapId: defaultMap.id,
                });
                toast.success(`Đã thêm Trận ${nextGameIndex} (${defaultMap.name})`);
                loadData();
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm trận Sinh tồn
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {brMatches.map((m, mIdx) => {
              const mapData =
                getMapById(m.mapId) ||
                getDefaultMapForGame(mIdx + 1) ||
                FREE_FIRE_MAPS.kalahari;
              const booyahResult = m.teamResults?.find((r) => r.isBooyah);

              return (
                <Card
                  key={m.id}
                  onClick={() => handleOpenBrDetail(m)}
                  className="p-5 hover:border-indigo-300 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between glass-surface relative overflow-hidden"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                          {m.stage === 'GROUP' ? 'Vòng Bảng' : 'Chung Kết'}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          Game #{mIdx + 1}
                        </span>
                      </div>
                      <MatchStatusBadge status={m.status} />
                    </div>

                    {/* Map Showcase */}
                    <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/80 border border-indigo-100 shadow-2xs">
                      <img
                        src={mapData.thumbnail}
                        alt={mapData.name}
                        className="w-14 h-9 object-cover rounded-lg shrink-0 border border-slate-200 shadow-2xs"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {mapData.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium truncate">
                            ({mapData.internationalName})
                          </span>
                        </div>
                        <span className="text-[10px] text-indigo-600 font-medium block">
                          Bản đồ thi đấu
                        </span>
                      </div>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {m.name}
                    </h4>

                    {booyahResult ? (
                      <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs">
                        <span className="text-[10px] text-amber-700 font-bold uppercase block">
                          👑 BOOYAH (Top 1):
                        </span>
                        <div className="flex items-center justify-between font-bold text-slate-900 mt-0.5">
                          <span>{booyahResult.teamName}</span>
                          <span className="text-amber-700 tabular-nums">
                            {booyahResult.totalPoints}đ ({booyahResult.killCount} kill)
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">
                        Bấm vào card để xem chi tiết hoặc cập nhật điểm.
                      </p>
                    )}
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>{formatDateTime(m.scheduledTime)}</span>
                    <span className="text-indigo-600 font-semibold group-hover:underline flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      Xem chi tiết trận →
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================
          TAB: VERSUS MATCHES (FREE FIRE TỬ CHIẾN & LIÊN QUÂN)
         ========================================================= */}
      {activeTab === 'versusmatches' && !isBattleRoyale && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Lịch đấu đối kháng & Kết quả ({versusMatches.length} Trận)
              </h3>
              <p className="text-xs text-slate-500">
                Bấm vào trận đấu để xem chi tiết, chọn bản đồ hoặc cập nhật tỷ số
              </p>
            </div>

            <Button
              variant="aurora"
              size="sm"
              onClick={handleOpenCreateVersusModal}
              className="font-bold text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              {isFreeFire ? 'Thêm trận Tử chiến' : 'Thêm trận đối kháng'}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {versusMatches.map((m) => {
              const mapData = isFreeFire
                ? getMapById(m.mapId) || getDefaultMapForGame(m.matchNumber) || FREE_FIRE_MAPS.kalahari
                : undefined;

              return (
                <Card
                  key={m.id}
                  onClick={() => handleOpenVersusDetail(m)}
                  className="p-5 hover:border-indigo-300 hover:shadow-lg transition-all cursor-pointer group shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs pb-3 mb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-indigo-600 font-bold">
                          {m.stageName || 'Vòng Bảng'} • {m.groupName || 'Bảng A'}
                        </span>
                        <span className="text-[10px] text-slate-500">• BO{m.bestOf || 3}</span>
                      </div>
                      <MatchStatusBadge status={m.status} />
                    </div>

                    {/* Free Fire Clash Squad Map Showcase */}
                    {mapData && (
                      <div className="flex items-center gap-2.5 p-2 rounded-xl bg-orange-50/70 border border-orange-200/80 mb-3 shadow-2xs">
                        <img
                          src={mapData.thumbnail}
                          alt={mapData.name}
                          className="w-12 h-8 object-cover rounded-lg shrink-0 border border-orange-300 shadow-2xs"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {mapData.name}
                            </span>
                            <span className="text-[10px] text-orange-700 bg-orange-100 px-1.5 py-0.5 rounded font-mono uppercase">
                              {mapData.internationalName}
                            </span>
                          </div>
                          <span className="text-[10px] text-orange-600 font-medium block">
                            Bản đồ thi đấu Tử chiến
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 my-2">
                      <div className="flex-1 text-left">
                        <h4
                          className={`text-xs font-bold truncate ${
                            m.status === 'COMPLETED' && m.winnerTeamId === m.teamAId ? 'text-emerald-700' : 'text-slate-900'
                          }`}
                        >
                          {m.teamAName}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200 font-mono text-sm font-black tabular-nums">
                        <span className={m.scoreA > m.scoreB ? 'text-emerald-700' : 'text-slate-800'}>
                          {m.scoreA}
                        </span>
                        <span className="text-slate-400">:</span>
                        <span className={m.scoreB > m.scoreA ? 'text-emerald-700' : 'text-slate-800'}>
                          {m.scoreB}
                        </span>
                      </div>

                      <div className="flex-1 text-right">
                        <h4
                          className={`text-xs font-bold truncate ${
                            m.status === 'COMPLETED' && m.winnerTeamId === m.teamBId ? 'text-emerald-700' : 'text-slate-900'
                          }`}
                        >
                          {m.teamBName}
                        </h4>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-2 border-t border-slate-100 text-[11px] text-slate-500">
                    <span>{formatDateTime(m.scheduledTime)}</span>
                    <span className="text-indigo-600 group-hover:underline font-semibold flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      Xem chi tiết trận →
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================
          TAB: TOURNAMENT STAGES (TỬ CHIẾN & LIÊN QUÂN)
         ========================================================= */}
      {activeTab === 'stages' && !isBattleRoyale && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Giai đoạn thi đấu đối kháng</h3>
              <p className="text-xs text-slate-500">
                Cấu hình Vòng bảng, Swiss và nhánh đấu Playoffs loại trực tiếp
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 font-bold flex items-center justify-center">
                    1
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Vòng Bảng (Group Stage)</h4>
                    <span className="text-[10px] text-amber-700 font-semibold">ĐANG DIỄN RA • BO3</span>
                  </div>
                </div>
                <Badge variant="warning">In Progress</Badge>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Chia bảng đấu vòng tròn tính điểm. Đội thắng giành 3 điểm, hòa 1 điểm, thua 0 điểm.
              </p>
            </Card>

            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-800 font-bold flex items-center justify-center">
                    2
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Vòng Playoffs (Chung Kết)</h4>
                    <span className="text-[10px] text-purple-700 font-semibold">CHỜ VÒNG BẢNG • BO5</span>
                  </div>
                </div>
                <Badge variant="outline">Pending</Badge>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Nhánh đấu loại trực tiếp Tứ kết, Bán kết và Chung kết tổng tranh cúp vô địch.
              </p>
            </Card>
          </div>
        </div>
      )}

      {/* =========================================================
          TAB: STANDINGS (FREE FIRE SINH TỒN VS VERSUS STANDINGS)
         ========================================================= */}
      {activeTab === 'standings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {isBattleRoyale
                  ? 'Bảng Xếp Hạng Free Fire Sinh Tồn'
                  : 'Bảng Xếp Hạng Tổng Sắp'}
              </h3>
              <p className="text-xs text-slate-500">
                {isBattleRoyale
                  ? 'Điểm tổng = Điểm Hạng Tổng (Top 1=12đ, Top 2=9đ...) + Tổng Kill (1 kill = 1đ). Booyah = Số trận Top 1.'
                  : 'Xếp hạng dựa trên Điểm, Hiệu số và Thành tích đối kháng.'}
              </p>
            </div>
          </div>

          {/* EXACT BATTLE ROYALE STANDINGS TABLE COLUMNS:
              | Hạng | Tên đội | Booyah | Điểm hạng | Tổng Kill | Điểm tổng | */}
          {isBattleRoyale ? (
            <Card className="overflow-hidden glass-surface border border-indigo-100/80 shadow-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gradient-to-r from-indigo-50/80 via-purple-50/50 to-indigo-50/80 border-b border-indigo-100/90 text-slate-700 uppercase font-bold text-[11px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4 w-12 text-center">Hạng</th>
                      <th className="py-3 px-4">Tên đội</th>
                      <th className="py-3 px-4 text-center font-bold text-amber-600">Booyah</th>
                      <th className="py-3 px-4 text-center">Điểm hạng</th>
                      <th className="py-3 px-4 text-center font-bold text-red-600">Tổng Kill</th>
                      <th className="py-3 px-4 text-center font-black text-slate-900">Điểm tổng</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {brStandings.map((s) => (
                      <tr
                        key={s.teamId}
                        className={`transition-colors ${
                          s.rank === 1
                            ? 'bg-gradient-to-r from-amber-50/60 via-yellow-50/30 to-transparent border-l-4 border-l-amber-500 font-bold'
                            : s.rank <= 3
                            ? 'bg-indigo-50/30 hover:bg-indigo-50/50'
                            : 'hover:bg-indigo-50/30'
                        }`}
                      >
                        <td className="py-3 px-4 text-center font-black tabular-nums">
                          <span
                            className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-xs ${
                              s.rank === 1
                                ? 'bg-amber-400 text-black font-black shadow-xs'
                                : s.rank === 2
                                ? 'bg-slate-200 text-black font-black'
                                : s.rank === 3
                                ? 'bg-amber-700 text-white font-black'
                                : 'text-slate-500'
                            }`}
                          >
                            {s.rank}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">{s.teamName}</td>
                        <td className="py-3 px-4 text-center tabular-nums font-black text-amber-600">
                          {s.booyahCount}
                        </td>
                        <td className="py-3 px-4 text-center tabular-nums font-semibold text-slate-700">
                          {s.placementPoints}
                        </td>
                        <td className="py-3 px-4 text-center tabular-nums font-bold text-red-600">
                          {s.totalKills}
                        </td>
                        <td className="py-3 px-4 text-center tabular-nums font-black text-sm text-indigo-700">
                          {s.totalPoints}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : (
            /* VERSUS STANDINGS TABLE */
            <Card className="overflow-hidden glass-surface border border-indigo-100/80 shadow-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gradient-to-r from-indigo-50/80 via-purple-50/50 to-indigo-50/80 border-b border-indigo-100/90 text-slate-700 uppercase font-bold text-[11px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4 w-12 text-center">Hạng</th>
                      <th className="py-3 px-4">Đội tuyển</th>
                      <th className="py-3 px-4 text-center">Trận</th>
                      <th className="py-3 px-4 text-center">Thắng</th>
                      <th className="py-3 px-4 text-center">Hòa</th>
                      <th className="py-3 px-4 text-center">Thua</th>
                      <th className="py-3 px-4 text-center">Hiệu số</th>
                      <th className="py-3 px-4 text-center font-bold text-slate-900">Điểm</th>
                      <th className="py-3 px-4 text-center">Phong độ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {versusStandings.map((s) => (
                      <tr key={s.teamId} className="hover:bg-indigo-50/40 transition-colors">
                        <td className="py-3 px-4 text-center font-black tabular-nums">
                          {s.rank}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">{s.teamName}</td>
                        <td className="py-3 px-4 text-center tabular-nums text-slate-700">{s.played}</td>
                        <td className="py-3 px-4 text-center tabular-nums text-emerald-600 font-bold">{s.won}</td>
                        <td className="py-3 px-4 text-center tabular-nums text-slate-500">{s.drawn}</td>
                        <td className="py-3 px-4 text-center tabular-nums text-rose-600">{s.lost}</td>
                        <td className="py-3 px-4 text-center tabular-nums font-mono text-slate-700">
                          {s.goalDifference > 0 ? `+${s.goalDifference}` : s.goalDifference}
                        </td>
                        <td className="py-3 px-4 text-center tabular-nums font-black text-sm text-indigo-700">
                          {s.points}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {s.form?.map((f, fIdx) => (
                              <span
                                key={fIdx}
                                className={`w-4 h-4 rounded text-[9px] font-bold flex items-center justify-center ${
                                  f === 'W'
                                    ? 'bg-emerald-600 text-white'
                                    : f === 'D'
                                    ? 'bg-amber-500 text-white'
                                    : 'bg-rose-600 text-white'
                                }`}
                              >
                                {f}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* =========================================================
          TAB: ARCHIVE
         ========================================================= */}
      {activeTab === 'archive' && (
        <div className="space-y-6 max-w-2xl">
          <Card className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Archive className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  Lưu Trữ Giải Đấu (Archive Vault)
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Đóng gói dữ liệu giải đấu thành bản ghi tĩnh kèm mã băm SHA-256 sau khi giải kết thúc.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-100/80 to-purple-100/70 border border-indigo-200 space-y-2 text-xs shadow-2xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Điều kiện lưu trữ:</span>
                <span className="font-bold text-slate-800">
                  Trạng thái giải phải là <code>COMPLETED</code>
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Trạng thái hiện tại:</span>
                <Badge variant={tournament.status === 'COMPLETED' ? 'success' : 'warning'}>
                  {tournament.status}
                </Badge>
              </div>
            </div>

            {tournament.status === 'COMPLETED' ? (
              <Button
                variant="primary"
                onClick={async () => {
                  await archiveService.archiveTournament(tournament.id);
                  toast.success('Đã lưu trữ giải đấu an toàn!');
                  loadData();
                }}
                className="font-bold text-xs"
              >
                <Archive className="w-4 h-4" />
                Đóng gói và đưa vào kho lưu trữ
              </Button>
            ) : (
              <p className="text-xs text-amber-700 bg-amber-50 p-3 rounded-lg border border-amber-200">
                Chỉ khi tất cả các trận đấu hoàn tất và trạng thái giải chuyển sang <strong>COMPLETED</strong>, bạn mới có thể đóng gói lưu trữ.
              </p>
            )}
          </Card>
        </div>
      )}

      {/* =========================================================
          MODALS & DIALOGS
         ========================================================= */}

      {/* MODAL: EDIT TOURNAMENT DETAILS */}
      <Dialog
        open={showEditModal}
        onOpenChange={setShowEditModal}
        maxWidth="lg"
        title="Chỉnh Sửa Cấu Hình Giải Đấu"
        description="Cập nhật thông tin, hạn ngạch số đội và đường dẫn Google Forms riêng."
      >
        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Mã giải đấu *</label>
              <Input
                value={editCode}
                onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                placeholder="VD: FF-BR-S1"
                className="font-mono font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Trạng thái giải</label>
              <Select
                value={editStatus}
                onChange={(val) => setEditStatus(val as TournamentStatus)}
                options={[
                  { value: 'DRAFT', label: 'Bản nháp (Draft)' },
                  { value: 'REGISTRATION', label: 'Mở đăng ký (Registration)' },
                  { value: 'READY', label: 'Sẵn sàng thi đấu (Ready)' },
                  { value: 'IN_PROGRESS', label: 'Đang thi đấu (In Progress)' },
                  { value: 'COMPLETED', label: 'Đã hoàn thành (Completed)' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Tên giải đấu *</label>
            <Input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Tên giải đấu..."
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Số lượng đội dự kiến</label>
            <Input
              type="number"
              min={2}
              max={50}
              value={editTargetTeams}
              onChange={(e) => setEditTargetTeams(Number(e.target.value))}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Google Forms URL riêng của giải đấu này
            </label>
            <Input
              value={editFormsUrl}
              onChange={(e) => setEditFormsUrl(e.target.value)}
              placeholder="https://docs.google.com/forms/d/e/.../viewform"
              icon={<Link className="w-3.5 h-3.5 text-slate-400" />}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Mô tả giải đấu</label>
            <Input
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              placeholder="Mô tả..."
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                setShowEditModal(false);
                setShowDeleteConfirm(true);
              }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Xóa giải đấu
            </Button>

            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => setShowEditModal(false)}>
                Hủy
              </Button>
              <Button variant="primary" size="sm" onClick={handleSaveTournamentEdit} className="font-bold">
                Lưu cấu hình
              </Button>
            </div>
          </div>
        </div>
      </Dialog>

      {/* CONFIRM DELETE DIALOG */}
      <ConfirmDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        title="Xác nhận xóa giải đấu?"
        description="Giải đấu và toàn bộ dữ liệu tuyển thủ, đội tuyển, trận đấu liên quan sẽ bị xóa khỏi bộ nhớ."
        confirmText="Xóa giải đấu"
        onConfirm={async () => {
          await tournamentService.deleteTournament(tournament.id);
          toast.success('Đã xóa giải đấu');
          navigate('/tournaments');
        }}
      />

      {/* CONFIRM RESHUFFLE DIALOG */}
      <ConfirmDialog
        open={showReshuffleConfirm}
        onOpenChange={setShowReshuffleConfirm}
        title="Đội hình hiện tại đã tồn tại"
        description="Bạn có chắc chắn muốn bốc thăm chia lại các đội tuyển chưa khóa? Các đội đã khóa sẽ được giữ nguyên."
        confirmText="Tiến hành chia lại"
        variant="primary"
        onConfirm={executeRandomize}
      />

      {/* UNIFIED MATCH DETAIL MODAL (HANDLES DETAIL VIEW, EDIT INFO WITH MAP SELECT & SCORE ENTRY) */}
      <MatchDetailModal
        isOpen={Boolean(selectedDetailMatch)}
        onClose={() => setSelectedDetailMatch(null)}
        matchType={selectedDetailMatch?.type || 'versus'}
        match={selectedDetailMatch?.match || null}
        gameId={tournament.gameId}
        tournamentName={tournament.name}
        teams={teams}
        onUpdated={loadData}
      />

      {/* MODAL: CREATE VERSUS MATCH (FOR CLASH SQUAD & LIÊN QUÂN) */}
      <Dialog
        open={isCreateVsModalOpen}
        onOpenChange={setIsCreateVsModalOpen}
        title={isFreeFire ? 'Thêm Trận Đấu Tử Chiến Mới' : 'Thêm Trận Đấu Đối Kháng Mới'}
        description="Lựa chọn bản đồ thi đấu chuẩn Free Fire và 2 đội đối đầu trực tiếp."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setIsCreateVsModalOpen(false)}>
              Hủy
            </Button>
            <Button variant="aurora" size="sm" onClick={handleCreateVersusMatch}>
              Tạo trận
            </Button>
          </div>
        }
      >
        <div className="py-2 space-y-4">
          {isFreeFire && (
            <MapSelect
              label="Lựa chọn bản đồ thi đấu Tử chiến (*):"
              value={newVsMapId}
              onChange={setNewVsMapId}
            />
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Select
                label="Đội tuyển A:"
                value={newVsTeamAId}
                onChange={setNewVsTeamAId}
                options={teams.map((t) => ({ value: t.id, label: t.name }))}
              />
            </div>
            <div>
              <Select
                label="Đội tuyển B:"
                value={newVsTeamBId}
                onChange={setNewVsTeamBId}
                options={teams.map((t) => ({ value: t.id, label: t.name }))}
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

      {/* MODAL: MANUAL ADD PARTICIPANT */}
      <Dialog
        open={showAddParticipant}
        onOpenChange={setShowAddParticipant}
        title="Thêm Tuyển Thủ Thủ Công"
        description="Nhập Họ tên, lựa chọn Đội tuyển và Vị trí thi đấu theo đúng quy định ITECROS."
      >
        <form onSubmit={handleAddParticipant} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Họ và tên tuyển thủ *</label>
            <Input
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              placeholder="VD: Nguyễn Văn An..."
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Đội tuyển phân công</label>
            <TeamSelect
              value={newTeamId}
              onChange={setNewTeamId}
              teams={teams}
              maxTeamMembers={tournament.gameId === 'free_fire' ? 4 : 5}
              allowUnassigned
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Vị trí thi đấu *</label>
            <PositionSelect
              value={newPosition}
              onChange={setNewPosition}
              gameId={tournament.gameId}
              occupiedPositions={
                teams.find((t) => t.id === newTeamId)?.members.map((m) => m.position) ?? []
              }
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowAddParticipant(false)}
            >
              Hủy
            </Button>
            <Button type="submit" variant="aurora" size="sm" className="font-bold">
              Xác nhận thêm
            </Button>
          </div>
        </form>
      </Dialog>

      {/* MODAL: EDIT PARTICIPANT */}
      <Dialog
        open={!!editingParticipant}
        onOpenChange={(open) => !open && setEditingParticipant(null)}
        title="Chỉnh Sửa Tuyển Thủ"
        description="Cập nhật Họ tên, điều chuyển Đội tuyển và thay đổi Vị trí thi đấu."
      >
        <form onSubmit={handleSaveParticipant} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Họ và tên tuyển thủ *</label>
            <Input
              value={editPFullName}
              onChange={(e) => setEditPFullName(e.target.value)}
              placeholder="Họ và tên..."
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Đội tuyển phân công</label>
            <TeamSelect
              value={editPTeamId}
              onChange={setEditPTeamId}
              teams={teams}
              maxTeamMembers={tournament.gameId === 'free_fire' ? 4 : 5}
              allowUnassigned
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Vị trí thi đấu *</label>
            <PositionSelect
              value={editPPosition}
              onChange={setEditPPosition}
              gameId={tournament.gameId}
              occupiedPositions={
                teams
                  .find((t) => t.id === editPTeamId)
                  ?.members.filter((m) => m.participantId !== editingParticipant?.id)
                  .map((m) => m.position) ?? []
              }
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setEditingParticipant(null)}
            >
              Hủy
            </Button>
            <Button type="submit" variant="primary" size="sm" className="font-bold">
              Lưu thay đổi
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
