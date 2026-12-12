import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SearchInput, Input } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';
import { Dialog } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { StatCard } from '@/components/ui/stat-card';
import { Select, TeamSelect, PositionSelect } from '@/components/ui/select';
import { participantService } from '@/services/participantService';
import { tournamentService } from '@/services/tournamentService';
import { teamService } from '@/services/teamService';
import { getGameById } from '@/constants/games';
import { Participant, Tournament, RegistrationStatus, Team } from '@/types';
import {
  Users,
  Filter,
  Plus,
  RefreshCw,
  Trash2,
  Edit2,
  CheckCircle2,
  UserCheck,
  UserX,
  FileSpreadsheet,
  ShieldAlert,
  Shield,
  Sparkles,
  Gamepad2,
  Flame,
} from 'lucide-react';
import { toast } from 'sonner';

export function ParticipantsPage() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>('ALL');
  const [selectedPosition, setSelectedPosition] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingParticipant, setEditingParticipant] = useState<Participant | null>(null);
  const [deletingParticipantId, setDeletingParticipantId] = useState<string | null>(null);

  // Form Fields
  const [formTournamentId, setFormTournamentId] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [formTeamId, setFormTeamId] = useState('');
  const [formPosition, setFormPosition] = useState('');
  const [formStatus, setFormStatus] = useState<RegistrationStatus>('APPROVED');
  const [tournamentTeams, setTournamentTeams] = useState<Team[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [tList, pList, allTeams] = await Promise.all([
        tournamentService.getTournaments(),
        participantService.getParticipants({
          tournamentId: selectedTournamentId === 'ALL' ? undefined : selectedTournamentId,
          position: selectedPosition === 'ALL' ? undefined : selectedPosition,
          search,
        }),
        teamService.getTeams(selectedTournamentId === 'ALL' ? undefined : selectedTournamentId),
      ]);
      setTournaments(tList);
      setParticipants(pList);
      setTeams(allTeams);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedTournamentId, selectedPosition, search]);

  // Load teams when modal tournament changes
  useEffect(() => {
    if (formTournamentId) {
      teamService.getTeams(formTournamentId).then(setTournamentTeams);
    } else {
      setTournamentTeams([]);
    }
  }, [formTournamentId]);

  const currentTournament = tournaments.find((t) => t.id === selectedTournamentId);
  const currentGame = currentTournament ? getGameById(currentTournament.gameId) : null;

  // Tournament for the modal form
  const modalTour = tournaments.find((t) => t.id === formTournamentId) || tournaments[0];
  const modalGame = modalTour ? getGameById(modalTour.gameId) : null;
  const maxTeamMembers = modalTour?.gameId === 'lien_quan' ? 5 : 4;

  // Occupied positions in the selected team (excluding the participant being edited)
  const targetTeam = tournamentTeams.find((t) => t.id === formTeamId);
  const occupiedPositions = targetTeam
    ? targetTeam.members
        .filter((m) => !editingParticipant || m.participantId !== editingParticipant.id)
        .map((m) => m.position.toUpperCase())
    : [];

  // Available positions for filter
  const filterPositionOptions = [
    { value: 'ALL', label: 'Tất cả vị trí thi đấu' },
    ...(currentGame
      ? currentGame.roles.map((r) => ({ value: r.key, label: `${r.name} (${r.key})` }))
      : [
          { value: 'RUSHER', label: 'Tiên phong (Rusher)' },
          { value: 'SNIPER', label: 'Xạ thủ (Sniper)' },
          { value: 'SUPPORT', label: 'Hỗ trợ (Support)' },
          { value: 'BOMBER', label: 'Bomber (Free Fire)' },
          { value: 'CAESAR', label: 'Đường Tà Thần Caesar' },
          { value: 'JUNGLE', label: 'Đi rừng (Jungle)' },
          { value: 'MID', label: 'Đường giữa (Mid)' },
          { value: 'DRAGON', label: 'Đường Rồng (AD)' },
        ]),
  ];

  const tournamentFilterOptions = [
    { value: 'ALL', label: 'Tất cả giải đấu' },
    ...tournaments.map((t) => ({
      value: t.id,
      label: `${t.name} (${t.code})`,
      subLabel: t.mode === 'BATTLE_ROYALE' ? 'Sinh tồn Squad 4' : t.mode === 'CLASH_SQUAD' ? 'Tử chiến 4v4' : 'Liên Quân 5v5',
    })),
  ];

  // Stats
  const totalCount = participants.length;
  const inTeamCount = participants.filter((p) => Boolean(p.teamId)).length;
  const freeAgentCount = participants.filter((p) => !p.teamId).length;
  const approvedCount = participants.filter((p) => p.registrationStatus === 'APPROVED').length;

  const handleOpenAdd = () => {
    const defaultTourId = selectedTournamentId !== 'ALL' ? selectedTournamentId : tournaments[0]?.id || '';
    setFormTournamentId(defaultTourId);
    setFormFullName('');
    setFormTeamId('');
    const tour = tournaments.find((t) => t.id === defaultTourId);
    const g = tour ? getGameById(tour.gameId) : null;
    setFormPosition(g?.roles[0]?.key || 'RUSHER');
    setFormStatus('APPROVED');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (p: Participant) => {
    setEditingParticipant(p);
    setFormTournamentId(p.tournamentId);
    setFormFullName(p.fullName);
    setFormTeamId(p.teamId || '');
    setFormPosition(p.position);
    setFormStatus(p.registrationStatus);
  };

  const handleSaveParticipant = async () => {
    if (!formFullName.trim()) {
      toast.error('Họ và tên không được để trống!');
      return;
    }
    if (!formTeamId) {
      toast.error('Vui lòng chọn đội tuyển cho tuyển thủ!');
      return;
    }
    if (!formPosition.trim()) {
      toast.error('Vui lòng chọn vị trí thi đấu!');
      return;
    }

    try {
      if (editingParticipant) {
        await participantService.updateParticipant(editingParticipant.id, {
          fullName: formFullName.trim(),
          teamId: formTeamId,
          position: formPosition.trim(),
          registrationStatus: formStatus,
        });
        toast.success(`Đã cập nhật tuyển thủ ${formFullName}`);
        setEditingParticipant(null);
      } else {
        await participantService.addParticipant({
          tournamentId: formTournamentId,
          fullName: formFullName.trim(),
          teamId: formTeamId,
          position: formPosition.trim(),
          registrationStatus: formStatus,
        });
        toast.success(`Đã thêm mới tuyển thủ ${formFullName} vào đội!`);
        setIsAddModalOpen(false);
      }
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Thao tác không thành công');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingParticipantId) return;
    try {
      await participantService.deleteParticipant(deletingParticipantId);
      toast.success('Đã xóa tuyển thủ thành công');
      setDeletingParticipantId(null);
      loadData();
    } catch {
      toast.error('Lỗi khi xóa tuyển thủ');
    }
  };

  const handleSyncForms = async () => {
    if (selectedTournamentId === 'ALL') {
      toast.info('Vui lòng chọn một giải đấu cụ thể để đồng bộ Google Forms!');
      return;
    }
    setIsSyncing(true);
    try {
      const res = await tournamentService.syncGoogleForms(selectedTournamentId);
      if (res.success) {
        toast.success(`Đồng bộ thành công! Thêm mới: ${res.newCount}, Trùng lặp: ${res.duplicateCount}`);
        loadData();
      }
    } catch (err: any) {
      toast.error(err.message || 'Lỗi khi đồng bộ Google Forms');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center shadow-xs">
              <Users className="w-4 h-4" />
            </span>
            Quản Lý Tuyển Thủ & Phân Bổ Đội Tuyển
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Dữ liệu chuẩn hóa: <strong>Họ tên</strong>, <strong>Đội tuyển</strong> và <strong>Vị trí thi đấu</strong> (Tuyệt đối không lưu trữ MSSV hay Game UID)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {selectedTournamentId !== 'ALL' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleSyncForms}
              disabled={isSyncing}
              className="text-xs font-semibold"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ Google Forms'}
            </Button>
          )}

          <Button
            variant="aurora"
            size="sm"
            onClick={handleOpenAdd}
            className="text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            Thêm tuyển thủ
          </Button>
        </div>
      </div>

      {/* Stats Bar with Neon Mist Styling */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="Tổng ứng viên"
          value={totalCount}
          icon={Users}
          colorScheme="indigo"
          description="Đã ghi nhận trong bộ lọc"
        />
        <StatCard
          label="Đã vào đội tuyển"
          value={inTeamCount}
          icon={UserCheck}
          colorScheme="emerald"
          description="Có vị trí chiến thuật"
        />
        <StatCard
          label="Tự do (Chưa vào đội)"
          value={freeAgentCount}
          icon={UserX}
          colorScheme="coral"
          description="Sẵn sàng bốc thăm / xếp đội"
        />
        <StatCard
          label="Hợp lệ (Approved)"
          value={approvedCount}
          icon={CheckCircle2}
          colorScheme="cyan"
          description="Đã duyệt đăng ký"
        />
      </div>

      {/* Google Forms Connection Banner */}
      {currentTournament && (
        <Card variant="glass" className="p-4 border-slate-200/80">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-xs">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800 text-sm">
                    Biểu mẫu Forms giải: {currentTournament.name}
                  </span>
                  <Badge
                    variant={
                      currentTournament.googleFormsSyncStatus === 'SYNCED'
                        ? 'success'
                        : currentTournament.googleFormsSyncStatus === 'FAILED'
                        ? 'danger'
                        : currentTournament.googleFormsSyncStatus === 'CONFIGURED'
                        ? 'info'
                        : 'default'
                    }
                  >
                    {currentTournament.googleFormsSyncStatus}
                  </Badge>
                </div>
                <p className="text-slate-500 font-mono text-[11px] truncate max-w-md mt-0.5">
                  {currentTournament.googleFormsUrl || 'Chưa liên kết biểu mẫu Google Forms'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              <span className="text-[11px] text-slate-400">
                {currentTournament.lastSyncedAt
                  ? `Đồng bộ: ${new Date(currentTournament.lastSyncedAt).toLocaleTimeString('vi-VN')}`
                  : 'Chưa đồng bộ'}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleSyncForms}
                disabled={isSyncing}
                className="text-xs h-7 px-3 bg-white"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                Đồng bộ ngay
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Filter and Search Bar with Custom Select Components */}
      <Card variant="glass" className="p-3.5 border-slate-200/80">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="w-full md:w-72">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo họ tên, đội hoặc vị trí..."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {/* Custom Select: Tournament */}
            <div className="w-full sm:w-64">
              <Select
                value={selectedTournamentId}
                onChange={(val) => {
                  setSelectedTournamentId(val);
                  setSelectedPosition('ALL');
                }}
                options={tournamentFilterOptions}
                icon={<Filter className="w-3.5 h-3.5" />}
                size="md"
              />
            </div>

            {/* Custom Select: Position */}
            <div className="w-full sm:w-56">
              <Select
                value={selectedPosition}
                onChange={setSelectedPosition}
                options={filterPositionOptions}
                size="md"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Table Card with Glass Surfaces & Neon Mist details */}
      <Card variant="glass" className="overflow-hidden border-indigo-100/80 shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gradient-to-r from-indigo-50/80 via-purple-50/50 to-indigo-50/80 border-b border-indigo-100/90 text-slate-700 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4 w-12 text-center">STT</th>
                <th className="py-3 px-4">Họ và tên</th>
                <th className="py-3 px-4">Vị trí thi đấu</th>
                <th className="py-3 px-4">Đội tuyển</th>
                <th className="py-3 px-4">Trạng thái duyệt</th>
                <th className="py-3 px-4">Giải đấu</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white/60 backdrop-blur-xs">
              {participants.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <EmptyState
                      title="Không tìm thấy tuyển thủ"
                      description="Chưa có ứng viên nào phù hợp với bộ lọc tìm kiếm hiện tại."
                      actionText="Thêm tuyển thủ mới"
                      onAction={handleOpenAdd}
                    />
                  </td>
                </tr>
              ) : (
                participants.map((p, idx) => {
                  const tour = tournaments.find((t) => t.id === p.tournamentId);
                  return (
                    <tr key={p.id} className="hover:bg-indigo-50/40 transition-colors">
                      <td className="py-3.5 px-4 text-center font-mono text-slate-400 font-medium">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {p.fullName}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200/90 shadow-2xs">
                          {p.position}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {p.teamName ? (
                          <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5 bg-indigo-50/60 px-2 py-0.5 rounded-md border border-indigo-100">
                            <Shield className="w-3 h-3 text-indigo-600" />
                            {p.teamName}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">
                            Tự do (Chưa vào đội)
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            p.registrationStatus === 'APPROVED'
                              ? 'success'
                              : p.registrationStatus === 'WAITLISTED'
                              ? 'warning'
                              : 'default'
                          }
                        >
                          {p.registrationStatus === 'APPROVED' ? 'Đã duyệt' : p.registrationStatus}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium text-[11px]">
                        {tour ? tour.name : p.tournamentId}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                            title="Chỉnh sửa & Chuyển đội"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingParticipantId(p.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Xóa"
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

      {/* Add / Edit Modal with TeamSelect and PositionSelect */}
      <Dialog
        isOpen={isAddModalOpen || Boolean(editingParticipant)}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingParticipant(null);
        }}
        title={editingParticipant ? 'Chỉnh Sửa & Điều Chuyển Tuyển Thủ' : 'Thêm Tuyển Thủ Mới Vào Đội Tuyển'}
        description="Điền đầy đủ thông tin: Họ tên, Đội tuyển trực thuộc và Vị trí thi đấu theo quy chuẩn ITECROS."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingParticipant(null);
              }}
            >
              Hủy
            </Button>
            <Button variant="aurora" size="sm" onClick={handleSaveParticipant}>
              {editingParticipant ? 'Lưu thay đổi' : 'Tạo tuyển thủ'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4 py-2">
          {/* Tournament Selection if adding new */}
          {!editingParticipant && (
            <div>
              <Select
                label="Giải đấu trực thuộc:"
                value={formTournamentId}
                onChange={setFormTournamentId}
                options={tournaments.map((t) => ({
                  value: t.id,
                  label: `${t.name} (${t.code})`,
                  subLabel: t.mode === 'BATTLE_ROYALE' ? 'Free Fire Sinh tồn' : t.mode === 'CLASH_SQUAD' ? 'Free Fire Tử chiến' : 'Liên Quân Mobile',
                }))}
              />
            </div>
          )}

          {/* 1. Full Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Họ và tên tuyển thủ <span className="text-rose-500">*</span>:
            </label>
            <Input
              value={formFullName}
              onChange={(e) => setFormFullName(e.target.value)}
              placeholder="VD: Nguyễn Văn Hoàng"
            />
          </div>

          {/* 2. Team Select (Required by user prompt) */}
          <div>
            <TeamSelect
              label="Đội tuyển trực thuộc (*):"
              value={formTeamId}
              onChange={setFormTeamId}
              teams={tournamentTeams}
              maxTeamMembers={maxTeamMembers}
              allowUnassigned={false}
            />
          </div>

          {/* 3. Position Select */}
          <div>
            <PositionSelect
              label="Vị trí thi đấu (*):"
              value={formPosition}
              onChange={setFormPosition}
              gameId={modalTour?.gameId || 'free_fire'}
              occupiedPositions={occupiedPositions}
            />
          </div>

          {/* 4. Registration Status */}
          <div>
            <Select
              label="Trạng thái phê duyệt:"
              value={formStatus}
              onChange={(val) => setFormStatus(val as RegistrationStatus)}
              options={[
                { value: 'APPROVED', label: 'Hợp lệ (APPROVED)' },
                { value: 'WAITLISTED', label: 'Chờ xếp danh sách (WAITLISTED)' },
                { value: 'REJECTED', label: 'Từ chối (REJECTED)' },
              ]}
            />
          </div>

          <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/90 flex items-start gap-2.5 text-xs text-amber-800">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Bảo mật & Quy tắc đội:</strong> ITECROS tuyệt đối không thu thập MSSV hoặc Game UID. Mỗi đội tối đa {maxTeamMembers} người, không được phép trùng vị trí trong cùng một đội.
            </span>
          </div>
        </div>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingParticipantId)}
        onClose={() => setDeletingParticipantId(null)}
        onConfirm={handleDeleteConfirm}
        title="Xác nhận xóa tuyển thủ"
        description="Tuyển thủ này sẽ bị xóa khỏi giải đấu và rút tên khỏi đội tuyển. Hành động này không thể hoàn tác."
        confirmText="Xác nhận xóa"
        variant="danger"
      />
    </div>
  );
}
