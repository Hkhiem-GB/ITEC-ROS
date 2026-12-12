import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { archiveService } from '@/services/archiveService';
import { ArchiveRecord } from '@/types';
import { formatDateTime } from '@/lib/utils';
import { Archive, Download, RotateCcw, ShieldCheck, FileCheck, Trophy, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export function ArchivesPage() {
  const [archives, setArchives] = useState<ArchiveRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await archiveService.getArchives();
      setArchives(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDownloadJSON = (record: ArchiveRecord) => {
    const jsonStr = JSON.stringify(record, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ITECROS-ARCHIVE-${record.tournamentCode}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Đã xuất file sao lưu JSON giải ${record.tournamentCode}!`);
  };

  const handleRestoreConfirm = async () => {
    if (!restoringId) return;
    try {
      await archiveService.restoreTournament(restoringId);
      toast.success('Đã khôi phục giải đấu về trạng thái hoạt động!');
      setRestoringId(null);
      loadData();
    } catch {
      toast.error('Lỗi khi khôi phục giải');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-500 text-white flex items-center justify-center shadow-xs">
              <Archive className="w-4 h-4" />
            </span>
            Kho Lưu Trữ Giải Đấu (Archive Vault)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Các mùa giải đã khép lại được đóng gói an toàn kèm mã băm SHA-256 xác thực tính nguyên vẹn dữ liệu
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {archives.length === 0 ? (
          <Card
            variant="glass"
            className="p-10 text-center border-indigo-100/80 bg-white/70 backdrop-blur-md shadow-xs text-slate-500 text-xs"
          >
            Chưa có giải đấu nào trong kho lưu trữ.
          </Card>
        ) : (
          archives.map((record) => (
            <Card
              key={record.id}
              variant="glass"
              className="p-5 border-indigo-100/80 bg-gradient-to-br from-white/95 via-white/90 to-indigo-50/20 backdrop-blur-xl shadow-xs hover:border-indigo-200 hover:shadow-md transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-black text-indigo-700 bg-indigo-50/90 border border-indigo-200/80 px-2 py-0.5 rounded-lg">
                      {record.tournamentCode}
                    </span>
                    <Badge variant={record.status === 'ARCHIVED' ? 'default' : 'success'}>
                      {record.status === 'ARCHIVED' ? 'Đã đóng gói' : record.status}
                    </Badge>
                  </div>

                  <h3 className="text-base font-black text-slate-900">
                    {record.tournamentName}
                  </h3>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">{record.format}</span>
                    <span>•</span>
                    <span>{record.participantCount} Tuyển thủ</span>
                    <span>•</span>
                    <span>{record.teamCount} Đội thi đấu</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-bold text-amber-900 bg-amber-50/90 px-2.5 py-0.5 rounded-lg border border-amber-200 shadow-2xs">
                      <Trophy className="w-3.5 h-3.5 text-amber-500" />
                      Vô địch: {record.winnerTeamName || 'Chưa xác định'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="text-right text-[11px] text-slate-500 hidden sm:block bg-white/70 backdrop-blur-xs p-2 rounded-xl border border-indigo-50">
                    <div className="flex items-center gap-1 justify-end font-medium">
                      <Calendar className="w-3 h-3 text-indigo-500" />
                      Lưu trữ: {formatDateTime(record.archivedAt)}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400 truncate max-w-xs mt-0.5">
                      SHA256: {record.checksum}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleDownloadJSON(record)}
                      className="text-xs font-semibold bg-white/90 shadow-2xs hover:bg-white"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Tải JSON
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setRestoringId(record.id)}
                      className="text-xs font-bold text-indigo-700 bg-indigo-50/80 border-indigo-200 hover:bg-indigo-100 shadow-2xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Khôi phục
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(restoringId)}
        onClose={() => setRestoringId(null)}
        onConfirm={handleRestoreConfirm}
        title="Khôi phục giải đấu đã lưu trữ"
        description="Giải đấu sẽ được đưa trở lại danh sách quản lý đang hoạt động. Bạn có chắc chắn muốn khôi phục?"
        confirmText="Xác nhận khôi phục"
        variant="warning"
      />
    </div>
  );
}
