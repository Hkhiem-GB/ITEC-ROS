import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Select } from '@/components/ui/select';
import { teamService } from '@/services/teamService';
import { tournamentService } from '@/services/tournamentService';
import { Team, Tournament } from '@/types';
import {
  Shield,
  Lock,
  Unlock,
  Shuffle,
  Filter,
  Users,
  Edit2,
  Trash2,
  Award,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export function TeamsPage() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState<Team[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTournament, setSelectedTournament] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);

  // Edit Team Name Modal
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [editTeamName, setEditTeamName] = useState('');

  // Delete Confirm
  const [deletingTeamId, setDeletingTeamId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [tList, teamList] = await Promise.all([
        tournamentService.getTournaments(),
        teamService.getTeams(selectedTournament === 'ALL' ? undefined : selectedTournament),
      ]);
      setTournaments(tList);
      setTeams(teamList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedTournament]);

  const handleToggleLock = async (teamId: string) => {
    const isLocked = await teamService.toggleLockTeam(teamId);
    toast.success(isLocked ? 'Đã khóa đội hình (Không thể bị bốc thăm ghi đè)' : 'Đã mở khóa đội hình');
    loadData();
  };

  const handleOpenEdit = (team: Team) => {
    setEditingTeam(team);
    setEditTeamName(team.name);
  };

  const handleSaveEdit = async () => {
    if (!editingTeam || !editTeamName.trim()) return;
    try {
      await teamService.updateTeam(editingTeam.id, { name: editTeamName.trim() });
      toast.success('Đã cập nhật tên đội tuyển');
      setEditingTeam(null);
      loadData();
    } catch {
      toast.error('Lỗi khi cập nhật tên đội');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTeamId) return;
    try {
      await teamService.deleteTeam(deletingTeamId);
      toast.success('Đã xóa đội tuyển và giải phóng tuyển thủ');
      setDeletingTeamId(null);
      loadData();
    } catch {
      toast.error('Lỗi khi xóa đội tuyển');
    }
  };

  const currentTour = tournaments.find((t) => t.id === selectedTournament);
  const totalLocked = teams.filter((t) => t.isLocked).length;
  const maxCapacity = currentTour?.gameId === 'lien_quan' ? 5 : 4;

  const tournamentFilterOptions = [
    { value: 'ALL', label: 'Tất cả giải đấu' },
    ...tournaments.map((t) => ({
      value: t.id,
      label: `${t.name} (${t.code})`,
      subLabel: t.mode === 'BATTLE_ROYALE' ? 'Sinh tồn Squad 4' : t.mode === 'CLASH_SQUAD' ? 'Tử chiến 4v4' : 'Liên Quân 5v5',
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-500 to-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Shield className="w-4 h-4" />
            </span>
            Quản Lý Đội Tuyển Toàn Hệ Thống
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi danh sách đội hình, cơ cấu vị trí chiến thuật và khóa sổ nhân sự thi đấu
          </p>
        </div>

        {/* Deduplicated Single Randomizer Button */}
        <Button
          variant="aurora"
          size="sm"
          onClick={() => navigate('/randomizer')}
          className="text-xs font-bold"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Mở Studio Bốc Thăm
        </Button>
      </div>

      {/* Filter and Stats Bar with Custom Select */}
      <Card variant="glass" className="p-3.5 border-slate-200/80">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="w-full sm:w-72">
            <Select
              value={selectedTournament}
              onChange={setSelectedTournament}
              options={tournamentFilterOptions}
              icon={<Filter className="w-3.5 h-3.5" />}
              size="md"
            />
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            <div>
              Tổng số đội: <strong className="text-slate-900">{teams.length}</strong>
            </div>
            <div>
              Đã khóa đội hình:{' '}
              <strong className="text-amber-600 font-bold">{totalLocked}</strong>
            </div>
          </div>
        </div>
      </Card>

      {/* Teams Grid with Neon Mists & Glass Cards */}
      {teams.length === 0 ? (
        <Card variant="glass" className="border-slate-200/80 py-12">
          <EmptyState
            title="Chưa có đội tuyển nào"
            description={
              selectedTournament === 'ALL'
                ? 'Hệ thống chưa tạo đội tuyển nào trong tất cả các giải đấu.'
                : `Giải đấu "${currentTour?.name}" chưa có danh sách đội tuyển.`
            }
            actionText="Bốc thăm tạo đội ngay"
            onAction={() => navigate('/randomizer')}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teams.map((team) => {
            const tour = tournaments.find((t) => t.id === team.tournamentId);
            const teamCap = tour?.gameId === 'lien_quan' ? 5 : 4;
            const isFull = team.members.length >= teamCap;

            return (
              <Card
                key={team.id}
                variant="glass"
                glow={team.isLocked ? 'purple' : 'none'}
                className={`flex flex-col justify-between border-indigo-100/80 shadow-sm hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all ${
                  team.isLocked
                    ? 'ring-1 ring-amber-400/60 bg-gradient-to-br from-white/95 via-amber-50/30 to-indigo-50/20'
                    : 'bg-gradient-to-br from-white/95 via-slate-50/70 to-indigo-50/25'
                }`}
              >
                <div>
                  <CardHeader className="p-4 pb-3 border-b border-indigo-100/60 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-50 to-purple-50 border border-indigo-200/80 text-indigo-700 flex items-center justify-center font-black text-xs font-mono shadow-2xs">
                        #{team.seedNumber || 1}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          {team.name}
                          {team.isLocked && (
                            <Lock className="w-3 h-3 text-amber-500 shrink-0" />
                          )}
                        </h4>
                        <span className="text-[10px] text-slate-400 block font-medium">
                          {tour ? tour.name : team.tournamentId}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleToggleLock(team.id)}
                        className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                          team.isLocked
                            ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                        title={team.isLocked ? 'Đang khóa - Nhấn để mở khóa' : 'Đang mở - Nhấn để khóa'}
                      >
                        {team.isLocked ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : (
                          <Unlock className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        onClick={() => handleOpenEdit(team)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Đổi tên đội"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => setDeletingTeamId(team.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Xóa đội"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </CardHeader>

                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                      <span>Thành viên ({team.members.length}/{teamCap}):</span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded-full text-[10px] border ${
                          isFull
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {isFull ? 'Đủ đội hình' : `Còn trống ${teamCap - team.members.length}`}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {team.members.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic py-2 text-center">
                          Đội chưa có thành viên nào
                        </p>
                      ) : (
                        team.members.map((member, mIdx) => (
                          <div
                            key={member.participantId || mIdx}
                            className="flex items-center justify-between p-2 rounded-xl bg-white/80 border border-indigo-100/70 text-xs hover:bg-white hover:border-indigo-200 transition-all shadow-2xs"
                          >
                            <div className="flex items-center gap-2 truncate pr-2">
                              <span className="w-4 h-4 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center text-[10px] font-mono font-bold shrink-0">
                                {mIdx + 1}
                              </span>
                              <span className="font-semibold text-slate-800 truncate">
                                {member.fullName || (member as any).participantName}
                              </span>
                            </div>

                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50/80 text-indigo-700 border border-indigo-200/80 shadow-2xs shrink-0">
                              {member.position}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </CardContent>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Edit Name Modal */}
      <Dialog
        isOpen={Boolean(editingTeam)}
        onClose={() => setEditingTeam(null)}
        title="Đổi Tên Đội Tuyển"
        size="sm"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setEditingTeam(null)}>
              Hủy
            </Button>
            <Button variant="aurora" size="sm" onClick={handleSaveEdit}>
              Lưu tên mới
            </Button>
          </div>
        }
      >
        <div className="py-2 space-y-3">
          <label className="block text-xs font-bold text-slate-700">
            Tên đội tuyển:
          </label>
          <Input
            value={editTeamName}
            onChange={(e) => setEditTeamName(e.target.value)}
            placeholder="Nhập tên mới cho đội..."
          />
        </div>
      </Dialog>

      {/* Delete Team Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingTeamId)}
        onClose={() => setDeletingTeamId(null)}
        onConfirm={handleDeleteConfirm}
        title="Xác nhận xóa đội tuyển"
        description="Khi xóa đội tuyển này, các tuyển thủ thành viên sẽ được chuyển về trạng thái Tự do (chưa vào đội). Bạn có chắc chắn muốn xóa?"
        confirmText="Xác nhận xóa"
        variant="danger"
      />
    </div>
  );
}
