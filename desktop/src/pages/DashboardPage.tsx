import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatCard } from '@/components/ui/stat-card';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { tournamentService } from '@/services/tournamentService';
import { mockStorage } from '@/services/mockStorage';
import { Tournament, AuditLog } from '@/types';
import { getGameLogos } from '@/constants/games';
import { formatDateTime } from '@/lib/utils';
import {
  Trophy,
  Users,
  Shield,
  Swords,
  Plus,
  Shuffle,
  Activity,
  ArrowRight,
  Flame,
  Gamepad2,
  FileSpreadsheet,
  Link,
} from 'lucide-react';
import { toast } from 'sonner';

export function DashboardPage() {
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const tList = await tournamentService.getTournaments();
        const aLogs = mockStorage.getAuditLogs();
        setTournaments(tList);
        setLogs(aLogs);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const totalTournaments = tournaments.length;
  const activeTournaments = tournaments.filter((t) => t.status === 'IN_PROGRESS').length;
  const totalParticipants = tournaments.reduce((acc, t) => acc + t.participantCount, 0);
  const totalTeams = tournaments.reduce((acc, t) => acc + t.currentTeamCount, 0);

  const getModeLabel = (t: Tournament) => {
    if (t.mode === 'BATTLE_ROYALE') return 'Sinh Tồn (Squad 4)';
    if (t.mode === 'CLASH_SQUAD') return 'Tử Chiến (4v4)';
    return '5v5 MOBA Chuẩn';
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome greeting */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-indigo-500/12 via-purple-500/8 to-cyan-500/10 backdrop-blur-2xl border border-indigo-200/80 shadow-[0_8px_32px_-4px_rgba(99,102,241,0.08)] relative overflow-hidden">
        {/* Soft Decorative Ambient Aura Inside Banner */}
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-gradient-to-bl from-cyan-400/20 via-indigo-400/15 to-transparent blur-2xl pointer-events-none" />
        <div className="space-y-1.5 relative z-10">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            <span className="text-xs font-black uppercase tracking-wider text-emerald-800">
              Hệ Thống Điều Hành Trực Tuyến
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Xin chào, Trưởng Ban Tổ Chức
          </h2>
          <p className="text-xs text-slate-600 max-w-xl leading-relaxed font-medium">
            Hệ thống điều hành giải đấu chuyên nghiệp: Phân tách hoàn toàn <strong>Free Fire Sinh Tồn</strong>, <strong>Free Fire Tử Chiến</strong> và <strong>Liên Quân Mobile</strong>.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex flex-wrap items-center gap-2 relative z-10">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/tournaments')}
            className="text-xs font-bold"
          >
            <Trophy className="w-3.5 h-3.5 text-indigo-600" />
            Xem giải đấu
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/randomizer')}
            className="text-xs font-bold"
          >
            <Shuffle className="w-3.5 h-3.5 text-purple-600" />
            Bốc thăm chia đội
          </Button>

          <Button
            variant="aurora"
            size="sm"
            onClick={() => navigate('/tournaments/create')}
            className="text-xs font-bold shadow-md hover:shadow-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            Tạo giải đấu mới
          </Button>
        </div>
      </div>

      {/* KPI Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Tổng giải đấu"
          value={totalTournaments}
          subtitle="Tất cả các mùa giải"
          icon={<Trophy className="w-5 h-5 text-indigo-600" />}
          trend={{ value: '3 chế độ thi đấu', isPositive: true }}
          colorScheme="indigo"
        />
        <StatCard
          title="Giải đang diễn ra"
          value={activeTournaments}
          subtitle="Đang trong giai đoạn thi đấu"
          icon={<Swords className="w-5 h-5 text-amber-500" />}
          colorScheme="coral"
        />
        <StatCard
          title="Tổng tuyển thủ"
          value={totalParticipants}
          subtitle="Đã đăng ký và duyệt hồ sơ"
          icon={<Users className="w-5 h-5 text-blue-600" />}
          trend={{ value: '+48 người chơi', isPositive: true }}
          colorScheme="cyan"
        />
        <StatCard
          title="Tổng đội tuyển"
          value={totalTeams}
          subtitle="Đã chốt danh sách đội"
          icon={<Shield className="w-5 h-5 text-emerald-600" />}
          colorScheme="emerald"
        />
      </div>

      {/* Main Grid: Active Tournaments & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Tournaments (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-gradient-to-br from-indigo-50/90 via-purple-50/70 to-cyan-50/60 backdrop-blur-2xl border border-indigo-200/90 shadow-[0_8px_32px_rgba(99,102,241,0.12)] overflow-hidden relative">
            <div className="h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400" />
            <CardHeader className="flex flex-row items-center justify-between py-4 px-5 border-b border-indigo-100/70">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-indigo-600" />
                <CardTitle className="text-sm font-bold text-slate-900">Giải đấu đang quản lý</CardTitle>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/tournaments')}
                className="text-xs text-indigo-700 hover:text-indigo-900 font-bold hover:bg-indigo-100/60"
              >
                Xem tất cả ({tournaments.length})
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </CardHeader>

            <CardContent className="p-3">
              <div className="space-y-2">
                {tournaments.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => navigate(`/tournaments/${t.id}`)}
                    className="p-3.5 rounded-2xl flex items-center justify-between bg-white/75 hover:bg-gradient-to-r hover:from-indigo-100/90 hover:via-purple-100/70 hover:to-white/90 border border-indigo-100/90 hover:border-indigo-300 transition-all cursor-pointer group shadow-2xs hover:shadow-md"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={getGameLogos(t.gameId).imgLogo}
                        alt={t.gameId}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 shadow-xs border border-indigo-200"
                      />
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <img
                            src={getGameLogos(t.gameId).nameLogo}
                            alt={t.gameId}
                            className="h-3 max-w-[70px] object-contain opacity-80"
                          />
                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                            {t.name}
                          </h4>
                          <span className="font-mono text-[10px] text-slate-500 font-bold bg-white/80 px-1.5 py-0.5 rounded border border-indigo-100">
                            [{t.code}]
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-600">
                          <span className="font-bold text-indigo-700 bg-indigo-100/80 border border-indigo-200/90 px-2 py-0.5 rounded-md text-[10px]">
                            {getModeLabel(t)}
                          </span>
                          <span>•</span>
                          <span>{t.participantCount} Tuyển thủ</span>
                          <span>•</span>
                          <span>{t.currentTeamCount}/{t.targetTeamCount} Đội</span>
                          {t.googleFormsUrl && (
                            <>
                              <span>•</span>
                              <span className="text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                <Link className="w-2.5 h-2.5 text-emerald-600" /> Có Form riêng
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Badge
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
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Integration Info card */}
          <Card className="bg-gradient-to-r from-indigo-100/90 via-purple-100/80 to-pink-100/70 backdrop-blur-xl border border-indigo-200/90 p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/25">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-900">
                  Google Forms Riêng Biệt Cho Từng Giải Đấu
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Mỗi giải đấu được cấu hình một đường dẫn Google Forms độc lập. Hệ thống chỉ trích xuất đúng <strong>Họ tên</strong> và <strong>Vị trí thi đấu</strong> (không lưu trữ mã sinh viên hoặc UID game).
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Recent Activity (Audit Log) */}
        <div className="space-y-4">
          <Card className="h-full bg-gradient-to-br from-purple-50/90 via-indigo-50/70 to-pink-50/60 backdrop-blur-2xl border border-purple-200/90 shadow-[0_8px_32px_rgba(168,85,247,0.12)] overflow-hidden relative">
            <div className="h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400" />
            <CardHeader className="py-4 px-5 border-b border-indigo-100/70">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                <CardTitle className="text-sm font-bold text-slate-900">Nhật ký hoạt động</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-3">
              <div className="space-y-2.5">
                {logs.slice(0, 6).map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-2xl bg-white/80 border border-indigo-100/90 hover:border-indigo-300 transition-all space-y-1 shadow-2xs hover:shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{log.action}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {formatDateTime(log.timestamp)}
                      </span>
                    </div>
                    {log.details && (
                      <p className="text-[11px] text-slate-600 leading-tight">
                        {log.details}
                      </p>
                    )}
                    <span className="text-[10px] text-indigo-700 font-black block pt-0.5">
                      Bởi: {log.performedBy}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
