import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SearchInput, Input } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';
import { Dialog } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Select } from '@/components/ui/select';
import { tournamentService } from '@/services/tournamentService';
import { Tournament, TournamentStatus, GameId, TournamentMode } from '@/types';
import { getGameLogos } from '@/constants/games';
import { formatDateTime } from '@/lib/utils';
import {
  Trophy,
  Plus,
  Calendar,
  Users,
  Shield,
  ArrowRight,
  Filter,
  Link,
  Edit2,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';

export function TournamentsPage() {
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedGame, setSelectedGame] = useState<GameId | 'ALL'>('ALL');
  const [selectedMode, setSelectedMode] = useState<TournamentMode | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<TournamentStatus | 'ALL'>('ALL');

  // Edit Modal State
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editTargetTeams, setEditTargetTeams] = useState(12);
  const [editStatus, setEditStatus] = useState<TournamentStatus>('REGISTRATION');
  const [editFormsUrl, setEditFormsUrl] = useState('');

  // Delete Confirm State
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchTournaments = async () => {
    setLoading(true);
    try {
      const data = await tournamentService.getTournaments({
        gameId: selectedGame,
        mode: selectedMode,
        status: selectedStatus,
        search,
      });
      setTournaments(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournaments();
  }, [selectedGame, selectedMode, selectedStatus, search]);

  const handleOpenEdit = (t: Tournament, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTournament(t);
    setEditName(t.name);
    setEditCode(t.code);
    setEditDesc(t.description || '');
    setEditTargetTeams(t.targetTeamCount);
    setEditStatus(t.status);
    setEditFormsUrl(t.googleFormsUrl || '');
  };

  const handleSaveEdit = async () => {
    if (!editingTournament) return;
    try {
      await tournamentService.updateTournament(editingTournament.id, {
        name: editName.trim(),
        code: editCode.trim().toUpperCase(),
        description: editDesc.trim(),
        targetTeamCount: editTargetTeams,
        status: editStatus,
        googleFormsUrl: editFormsUrl.trim() || undefined,
      });
      toast.success('Đã cập nhật thông tin giải đấu!');
      setEditingTournament(null);
      fetchTournaments();
    } catch {
      toast.error('Lỗi khi lưu thông tin giải');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    try {
      await tournamentService.deleteTournament(deletingId);
      toast.success('Đã xóa giải đấu thành công');
      setDeletingId(null);
      fetchTournaments();
    } catch {
      toast.error('Lỗi khi xóa giải đấu');
    }
  };

  const getModeBadge = (t: Tournament) => {
    if (t.mode === 'BATTLE_ROYALE') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
          Sinh Tồn (Squad 4)
        </span>
      );
    }
    if (t.mode === 'CLASH_SQUAD') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
          Tử Chiến (4v4)
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
        Liên Quân 5v5 MOBA
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Quản Lý Giải Đấu
          </h2>
          <p className="text-xs text-slate-500">
            Tạo mới, chỉnh sửa cấu hình, gắn liên kết Google Forms và điều hành giải đấu
          </p>
        </div>

        <Button
          variant="aurora"
          onClick={() => navigate('/tournaments/create')}
          className="font-bold self-start sm:self-auto shadow-md hover:shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          Tạo giải đấu mới
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 p-4.5 rounded-2xl bg-gradient-to-r from-indigo-100/90 via-purple-50/80 to-cyan-100/80 backdrop-blur-2xl border border-indigo-200/90 shadow-sm">
        <div className="w-full lg:w-80">
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc mã giải..."
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Game filter pills */}
          <div className="flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs">
            <button
              onClick={() => {
                setSelectedGame('ALL');
                setSelectedMode('ALL');
              }}
              className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                selectedGame === 'ALL'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả game
            </button>
            <button
              onClick={() => setSelectedGame('free_fire')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                selectedGame === 'free_fire'
                  ? 'bg-white text-rose-600 shadow-2xs font-bold ring-1 ring-rose-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <img src={getGameLogos('free_fire').imgLogo} alt="Free Fire" className="w-4 h-4 rounded-xs object-cover" />
              Free Fire
            </button>
            <button
              onClick={() => setSelectedGame('lien_quan')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                selectedGame === 'lien_quan'
                  ? 'bg-white text-purple-600 shadow-2xs font-bold ring-1 ring-purple-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <img src={getGameLogos('lien_quan').imgLogo} alt="Liên Quân" className="w-4 h-4 rounded-xs object-cover" />
              Liên Quân
            </button>
          </div>

          {/* Mode filter pills */}
          {selectedGame === 'free_fire' && (
            <div className="flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs">
              <button
                onClick={() => setSelectedMode('ALL')}
                className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                  selectedMode === 'ALL' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600'
                }`}
              >
                Tất cả chế độ
              </button>
              <button
                onClick={() => setSelectedMode('BATTLE_ROYALE')}
                className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                  selectedMode === 'BATTLE_ROYALE' ? 'bg-white text-red-600 shadow-2xs font-bold' : 'text-slate-600'
                }`}
              >
                Sinh Tồn
              </button>
              <button
                onClick={() => setSelectedMode('CLASH_SQUAD')}
                className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                  selectedMode === 'CLASH_SQUAD' ? 'bg-white text-amber-700 shadow-2xs font-bold' : 'text-slate-600'
                }`}
              >
                Tử Chiến
              </button>
            </div>
          )}

          {/* Status filter pills */}
          <div className="flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs">
            <button
              onClick={() => setSelectedStatus('ALL')}
              className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                selectedStatus === 'ALL' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600'
              }`}
            >
              Tất cả
            </button>
            <button
              onClick={() => setSelectedStatus('IN_PROGRESS')}
              className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                selectedStatus === 'IN_PROGRESS' ? 'bg-white text-amber-700 shadow-2xs font-bold' : 'text-slate-600'
              }`}
            >
              Đang đấu
            </button>
            <button
              onClick={() => setSelectedStatus('REGISTRATION')}
              className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                selectedStatus === 'REGISTRATION' ? 'bg-white text-blue-700 shadow-2xs font-bold' : 'text-slate-600'
              }`}
            >
              Đăng ký
            </button>
            <button
              onClick={() => setSelectedStatus('COMPLETED')}
              className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                selectedStatus === 'COMPLETED' ? 'bg-white text-emerald-700 shadow-2xs font-bold' : 'text-slate-600'
              }`}
            >
              Hoàn thành
            </button>
          </div>
        </div>
      </div>

      {/* Tournaments Grid */}
      {tournaments.length === 0 ? (
        <EmptyState
          icon={<Trophy className="w-8 h-8 text-slate-400" />}
          title="Không tìm thấy giải đấu phù hợp"
          description="Hãy thử thay đổi tiêu chí lọc hoặc khởi tạo một giải đấu mới ngay bây giờ."
          actionText="Tạo giải đấu mới"
          onAction={() => navigate('/tournaments/create')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tournaments.map((t) => {
            const logos = getGameLogos(t.gameId);
            const isFF = t.gameId === 'free_fire';

            return (
              <Card
                key={t.id}
                onClick={() => navigate(`/tournaments/${t.id}`)}
                className={`flex flex-col justify-between transition-all duration-300 cursor-pointer group relative overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 ${
                  isFF
                    ? 'border-2 border-rose-300 hover:border-rose-500 bg-gradient-to-br from-rose-50/90 via-purple-50/50 to-white/95'
                    : 'border-2 border-purple-300 hover:border-purple-500 bg-gradient-to-br from-indigo-50/90 via-purple-50/50 to-white/95'
                }`}
              >
                <CardHeader className="p-5 pb-3.5 border-b border-indigo-100/70">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      {/* Game Avatar using img-logo */}
                      <img
                        src={logos.imgLogo}
                        alt={logos.alt}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 shadow-sm border border-slate-200/90 group-hover:scale-105 transition-transform"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-mono text-[10px] text-indigo-700 font-extrabold bg-indigo-50/90 px-1.5 py-0.5 rounded border border-indigo-200/80">
                            {t.code}
                          </span>
                          {/* Franchise recognition using name-logo */}
                          <img
                            src={logos.nameLogo}
                            alt={logos.alt}
                            className="h-3.5 max-w-[95px] object-contain rounded brightness-95 opacity-90 group-hover:opacity-100 transition-opacity"
                          />
                        </div>
                        {/* Auto-wrap long tournament title, strictly no ellipsis */}
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors break-words leading-snug">
                          {t.name}
                        </h3>
                      </div>
                    </div>

                    {/* Status Badge: strictly 1 single line */}
                    <Badge
                      className="shrink-0 whitespace-nowrap self-start"
                      variant={
                        t.status === 'IN_PROGRESS'
                          ? 'warning'
                          : t.status === 'COMPLETED'
                          ? 'success'
                          : t.status === 'ARCHIVED'
                          ? 'default'
                          : 'info'
                      }
                    >
                      {t.status === 'IN_PROGRESS'
                        ? 'Đang đấu'
                        : t.status === 'COMPLETED'
                        ? 'Hoàn thành'
                        : t.status === 'ARCHIVED'
                        ? 'Đã lưu trữ'
                        : 'Đăng ký'}
                    </Badge>
                  </div>

                  <div className="pt-2.5 flex items-center gap-2">
                    {getModeBadge(t)}
                  </div>

                  {t.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 mt-2 leading-relaxed">
                      {t.description}
                    </p>
                  )}
                </CardHeader>

                <CardContent className="p-5 pt-0">
                  <div className="grid grid-cols-3 gap-2 py-3 px-3 rounded-xl bg-gradient-to-r from-indigo-50/60 via-purple-50/30 to-indigo-50/60 border border-indigo-100/70 text-center my-3">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Đội tuyển</span>
                      <span className="text-xs font-bold text-slate-800 tabular-nums">
                        {t.currentTeamCount}/{t.targetTeamCount}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Tuyển thủ</span>
                      <span className="text-xs font-bold text-slate-800 tabular-nums">
                        {t.participantCount}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Trận đấu</span>
                      <span className="text-xs font-bold text-slate-800 tabular-nums">
                        {t.matchCount}
                      </span>
                    </div>
                  </div>

                  {/* NOTE: Google Forms display block on card has been removed as requested */}

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-2.5 border-t border-indigo-100/80">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => handleOpenEdit(t, e)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        title="Chỉnh sửa giải đấu"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingId(t.id);
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Xóa giải đấu"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="flex items-center gap-1 text-indigo-600 font-semibold text-xs group-hover:translate-x-0.5 transition-transform">
                      Vào giải <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* EDIT TOURNAMENT MODAL */}
      <Dialog
        open={!!editingTournament}
        onOpenChange={(open) => !open && setEditingTournament(null)}
        maxWidth="lg"
        title="Chỉnh Sửa Thông Tin Giải Đấu"
        description="Cập nhật cấu hình, hạn ngạch đội và đường dẫn Google Forms riêng biệt cho giải đấu."
      >
        {editingTournament && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-indigo-50/80 via-purple-50/60 to-white/90 border border-indigo-200/80 shadow-2xs">
              <img
                src={getGameLogos(editingTournament.gameId).imgLogo}
                alt={editingTournament.name}
                className="w-11 h-11 rounded-lg object-cover shadow-xs border border-slate-200"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <img
                    src={getGameLogos(editingTournament.gameId).nameLogo}
                    alt={editingTournament.gameId}
                    className="h-4 object-contain brightness-95"
                  />
                  <span className="font-mono text-xs font-bold text-indigo-700 bg-white/80 px-1.5 py-0.5 rounded border border-indigo-200">
                    [{editingTournament.code}]
                  </span>
                </div>
                <p className="text-xs text-slate-700 font-bold truncate mt-0.5">{editingTournament.name}</p>
              </div>
            </div>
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
                  { value: 'ARCHIVED', label: 'Lưu trữ (Archived)' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Tên giải đấu *</label>
            <Input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="VD: Free Fire Đại Chiến Sinh Tồn..."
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
              Đường dẫn Google Forms riêng của giải
            </label>
            <Input
              value={editFormsUrl}
              onChange={(e) => setEditFormsUrl(e.target.value)}
              placeholder="https://docs.google.com/forms/d/e/.../viewform"
              icon={<Link className="w-3.5 h-3.5 text-slate-400" />}
            />
            <p className="text-[10px] text-slate-500">
              Mỗi giải dùng một biểu mẫu riêng. Dữ liệu chỉ lấy Họ tên và Vị trí thi đấu.
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Mô tả giải</label>
            <Input
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              placeholder="Mô tả tóm tắt..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setEditingTournament(null)}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveEdit}
              className="font-bold"
            >
              Lưu thay đổi
            </Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* DELETE CONFIRM DIALOG */}
      <ConfirmDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        title="Xác nhận xóa giải đấu?"
        description="Toàn bộ thông tin giải đấu, danh sách tuyển thủ và đội tuyển liên quan sẽ bị xóa khỏi bộ nhớ thử nghiệm."
        confirmText="Xóa giải đấu"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
