import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { tournamentService } from '@/services/tournamentService';
import { SUPPORTED_GAMES, getGameLogos } from '@/constants/games';
import { GameId, TournamentMode } from '@/types';
import {
  Trophy,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Users,
  Shield,
  Layers,
  Sparkles,
  Link,
  FileSpreadsheet,
} from 'lucide-react';
import { toast } from 'sonner';

const STEPS = [
  { id: 1, name: 'Game & Chế độ' },
  { id: 2, name: 'Thông tin giải' },
  { id: 3, name: 'Hạn ngạch đội' },
  { id: 4, name: 'Google Forms URL' },
  { id: 5, name: 'Xác nhận tạo' },
];

export function TournamentWizardPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [selectedGame, setSelectedGame] = useState<GameId>('free_fire');
  const [selectedMode, setSelectedMode] = useState<TournamentMode>('BATTLE_ROYALE');
  const [code, setCode] = useState('FF-BR-S2');
  const [name, setName] = useState('Free Fire Sinh Tồn Mùa 2');
  const [description, setDescription] = useState('Giải đấu sinh tồn Free Fire chuẩn 12 đội Squad.');
  const [targetTeams, setTargetTeams] = useState(12);
  const [googleFormsUrl, setGoogleFormsUrl] = useState('https://docs.google.com/forms/d/e/demo-form-url/viewform');

  const gameMeta = SUPPORTED_GAMES.find((g) => g.id === selectedGame)!;

  const handleNext = () => {
    if (currentStep === 1 && !selectedMode) {
      toast.error('Vui lòng chọn chế độ thi đấu');
      return;
    }
    if (currentStep === 2 && (!name.trim() || !code.trim())) {
      toast.error('Vui lòng nhập đầy đủ Tên giải đấu và Mã giải');
      return;
    }
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const created = await tournamentService.createTournament({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        gameId: selectedGame,
        mode: selectedMode,
        format: selectedGame === 'free_fire' ? 'TEAM_4' : 'TEAM_5',
        status: 'REGISTRATION',
        description,
        targetTeamCount: targetTeams,
        googleFormsUrl: googleFormsUrl.trim() || undefined,
        startDate: new Date().toISOString(),
      });
      toast.success(`Đã tạo thành công giải đấu: ${created.name}`);
      navigate(`/tournaments/${created.id}`);
    } catch {
      toast.error('Không thể tạo giải đấu');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Khởi Tạo Giải Đấu Mới
          </h2>
          <p className="text-xs text-slate-500">
            Quy trình thiết lập chuẩn quốc tế theo từng bước cho Ban tổ chức ITECROS
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate('/tournaments')}>
          Hủy bỏ
        </Button>
      </div>

      {/* Stepper Progress Bar */}
      <div className="flex items-center justify-between p-4.5 rounded-2xl bg-gradient-to-r from-white/95 via-indigo-50/25 to-purple-50/20 backdrop-blur-xl border border-indigo-100/80 shadow-xs">
        {STEPS.map((s, idx) => {
          const isDone = s.id < currentStep;
          const isCurrent = s.id === currentStep;

          return (
            <React.Fragment key={s.id}>
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black transition-all ${
                    isDone
                      ? 'bg-gradient-to-tr from-emerald-500 to-teal-600 text-white shadow-xs'
                      : isCurrent
                      ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/25 ring-2 ring-indigo-300/50'
                      : 'bg-white/90 border border-indigo-100 text-slate-400'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : s.id}
                </div>
                <span
                  className={`text-xs hidden md:inline transition-colors ${
                    isCurrent ? 'text-slate-900 font-black' : isDone ? 'text-slate-700 font-semibold' : 'text-slate-400 font-medium'
                  }`}
                >
                  {s.name}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2.5 rounded-full transition-colors ${
                    isDone ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-indigo-100/80'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Step Content Card */}
      <Card
        variant="glass"
        className="min-h-[420px] p-6 flex flex-col justify-between border-indigo-100/80 bg-gradient-to-br from-white/95 via-white/90 to-indigo-50/20 backdrop-blur-xl shadow-xs"
      >
        {/* Step 1: Select Game & Mode */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-black text-slate-900">Bước 1: Chọn Tựa Game & Chế Độ Thi Đấu</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Lựa chọn chính xác thể thức: Sinh tồn (Battle Royale), Tử chiến (Clash Squad), hoặc Liên Quân 5v5 MOBA.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* Free Fire Sinh tồn */}
              <div
                onClick={() => {
                  setSelectedGame('free_fire');
                  setSelectedMode('BATTLE_ROYALE');
                  setTargetTeams(12);
                  setCode('FF-BR-S2');
                  setName('Free Fire Sinh Tồn Mùa 2');
                }}
                className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                  selectedGame === 'free_fire' && selectedMode === 'BATTLE_ROYALE'
                    ? 'border-rose-400 bg-gradient-to-br from-rose-50/90 via-white/95 to-orange-50/40 shadow-sm ring-2 ring-rose-300/40'
                    : 'border-indigo-100/70 bg-white/80 hover:border-indigo-200 hover:bg-white shadow-2xs'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={getGameLogos('free_fire').imgLogo}
                      alt="Free Fire"
                      className="w-12 h-12 rounded-xl object-cover shrink-0 shadow-xs border border-rose-200"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <img
                          src={getGameLogos('free_fire').nameLogo}
                          alt="Free Fire"
                          className="h-3.5 max-w-[80px] object-contain"
                        />
                      </div>
                      <h4 className="text-xs font-bold text-slate-900">Free Fire Sinh Tồn</h4>
                      <span className="text-[10px] text-rose-600 font-black uppercase tracking-wider">
                        Squad 4 người
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    12 đội cùng tranh tài sinh tồn. Bảng xếp hạng Top 1-12 & Kill. Thể thức cố định Vòng bảng và Chung kết.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-rose-200/50 text-[10px] text-rose-700 font-semibold">
                  ✓ Bảng điểm: Booyah, Điểm hạng, Kill
                </div>
              </div>

              {/* Free Fire Tử chiến */}
              <div
                onClick={() => {
                  setSelectedGame('free_fire');
                  setSelectedMode('CLASH_SQUAD');
                  setTargetTeams(8);
                  setCode('FF-CS-S1');
                  setName('Free Fire Tử Chiến Cúp S1');
                }}
                className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                  selectedGame === 'free_fire' && selectedMode === 'CLASH_SQUAD'
                    ? 'border-amber-400 bg-gradient-to-br from-amber-50/90 via-white/95 to-orange-50/40 shadow-sm ring-2 ring-amber-300/40'
                    : 'border-indigo-100/70 bg-white/80 hover:border-indigo-200 hover:bg-white shadow-2xs'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={getGameLogos('free_fire').imgLogo}
                      alt="Free Fire"
                      className="w-12 h-12 rounded-xl object-cover shrink-0 shadow-xs border border-amber-200"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <img
                          src={getGameLogos('free_fire').nameLogo}
                          alt="Free Fire"
                          className="h-3.5 max-w-[80px] object-contain"
                        />
                      </div>
                      <h4 className="text-xs font-bold text-slate-900">Free Fire Tử Chiến</h4>
                      <span className="text-[10px] text-amber-700 font-black uppercase tracking-wider">
                        Đối kháng 4v4
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Thi đấu đối kháng trực tiếp 4v4 thắng/thua theo thể thức BO1, BO3, BO5. Hỗ trợ Vòng bảng, Swiss, Playoffs.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-amber-200/50 text-[10px] text-amber-800 font-semibold">
                  ✓ Đối kháng nhánh đấu & tính điểm W/L
                </div>
              </div>

              {/* Liên Quân Mobile */}
              <div
                onClick={() => {
                  setSelectedGame('lien_quan');
                  setSelectedMode('STANDARD_5V5');
                  setTargetTeams(8);
                  setCode('AOV-S1');
                  setName('Liên Quân Mobile Clash S1');
                }}
                className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                  selectedGame === 'lien_quan'
                    ? 'border-purple-400 bg-gradient-to-br from-purple-50/90 via-white/95 to-indigo-50/40 shadow-sm ring-2 ring-purple-300/40'
                    : 'border-indigo-100/70 bg-white/80 hover:border-indigo-200 hover:bg-white shadow-2xs'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={getGameLogos('lien_quan').imgLogo}
                      alt="Liên Quân Mobile"
                      className="w-12 h-12 rounded-xl object-cover shrink-0 shadow-xs border border-purple-200"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <img
                          src={getGameLogos('lien_quan').nameLogo}
                          alt="Liên Quân Mobile"
                          className="h-3.5 max-w-[90px] object-contain"
                        />
                      </div>
                      <h4 className="text-xs font-bold text-slate-900">Liên Quân Mobile</h4>
                      <span className="text-[10px] text-purple-700 font-black uppercase tracking-wider">
                        Đội hình 5v5 Chuẩn
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Thể thức 5v5 MOBA tiêu chuẩn (Caesar, Rừng, Mid, Dragon, Trợ thủ). Vòng bảng, Swiss, Tứ kết, Bán kết, Chung kết.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-purple-200/50 text-[10px] text-purple-800 font-semibold">
                  ✓ 5 vị trí chiến thuật chuẩn MOBA
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Basic Info */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-black text-slate-900">Bước 2: Thông Tin Cơ Bản</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Nhập tên định danh và mã giải đấu để phân loại và tạo bảng đấu.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Mã giải đấu (Tournament Code) *
                  </label>
                  <Input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="VD: FF-BR-S2, AOV-2026..."
                    className="font-mono uppercase font-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Tên giải đấu *
                  </label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="VD: Free Fire Đại Chiến Sinh Tồn S2..."
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Mô tả giải đấu
                </label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả tóm tắt về thể lệ và quy mô..."
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Team Quota & Roles */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-black text-slate-900">Bước 3: Hạn Ngạch Đội & Cấu Trúc Vị Trí</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Xác định số đội dự kiến và kiểm tra quy chuẩn vị trí tương ứng với chế độ đang chọn:
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Số lượng đội tuyển dự kiến
                </label>
                <Input
                  type="number"
                  value={targetTeams}
                  onChange={(e) => setTargetTeams(Number(e.target.value))}
                  min={2}
                  max={50}
                />
                <p className="text-[11px] text-slate-500">
                  {selectedGame === 'free_fire'
                    ? 'Free Fire quy chuẩn Squad 4 thành viên (12 đội = 48 người chơi).'
                    : 'Liên Quân quy chuẩn 5 thành viên (8 đội = 40 người chơi).'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/80 backdrop-blur-md border border-indigo-100/80 space-y-2.5 shadow-2xs">
                <h4 className="text-xs font-black text-slate-800">
                  Cấu trúc vị trí bắt buộc cho mỗi đội hình:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {gameMeta.roles.map((r) => (
                    <span
                      key={r.key}
                      className="px-3 py-1 rounded-xl text-xs font-bold shadow-2xs"
                      style={{
                        backgroundColor: r.badgeBg,
                        color: r.color,
                        border: `1px solid ${r.badgeBorder}`,
                      }}
                    >
                      {r.name} ({r.key})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Google Forms URL per Tournament */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-black text-slate-900">Bước 4: Liên Kết Biểu Mẫu Google Forms Riêng</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Mỗi giải đấu sử dụng một Google Forms riêng biệt để tiếp nhận danh sách người đăng ký.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Đường dẫn Google Forms của giải đấu này
                </label>
                <Input
                  value={googleFormsUrl}
                  onChange={(e) => setGoogleFormsUrl(e.target.value)}
                  placeholder="https://docs.google.com/forms/d/e/.../viewform"
                  icon={<Link className="w-4 h-4 text-indigo-600" />}
                />
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50/90 via-purple-50/50 to-indigo-50/80 border border-indigo-200/80 space-y-2 text-xs text-slate-700 shadow-2xs">
                <div className="flex items-center gap-2 font-black text-indigo-950">
                  <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                  Quy định bất biến về đồng bộ dữ liệu:
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  Biểu mẫu Google Forms có thể thu thập 4 trường: <em>Họ tên, Mã sinh viên, UID game, Vị trí</em>. Tuy nhiên, hệ thống ITECROS <strong>CHỈ TIẾP NHẬN VÀ LƯU TRỮ 2 TRƯỜNG</strong>: <strong>Họ tên</strong> và <strong>Vị trí thi đấu</strong>. Tuyệt đối không lưu trữ hoặc hiển thị Mã sinh viên hay UID game.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Review & Confirm */}
        {currentStep === 5 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-black text-slate-900">Bước 5: Kiểm Tra & Hoàn Tất Khởi Tạo</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Rà soát lại toàn bộ thông số trước khi đưa giải đấu vào hệ thống:
              </p>
            </div>

            <div className="p-4.5 rounded-2xl bg-white/85 backdrop-blur-md border border-indigo-100/80 space-y-3 text-xs shadow-2xs">
              <div className="flex justify-between border-b border-indigo-50 pb-2">
                <span className="text-slate-500">Tựa game & Chế độ:</span>
                <span className="font-black text-slate-900">
                  {gameMeta.name} — {selectedMode === 'BATTLE_ROYALE' ? 'Sinh Tồn (Battle Royale)' : selectedMode === 'CLASH_SQUAD' ? 'Tử Chiến (Clash Squad)' : '5v5 MOBA Chuẩn'}
                </span>
              </div>
              <div className="flex justify-between border-b border-indigo-50 pb-2">
                <span className="text-slate-500">Mã giải đấu:</span>
                <span className="font-mono font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">{code}</span>
              </div>
              <div className="flex justify-between border-b border-indigo-50 pb-2">
                <span className="text-slate-500">Tên giải:</span>
                <span className="font-bold text-slate-900">{name}</span>
              </div>
              <div className="flex justify-between border-b border-indigo-50 pb-2">
                <span className="text-slate-500">Quy chuẩn đội:</span>
                <span className="font-bold text-slate-900">
                  {selectedGame === 'free_fire' ? 'Squad 4 người' : 'Team 5 người'} (Hạn ngạch: {targetTeams} Đội)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Google Forms liên kết:</span>
                <span className="font-mono text-[11px] text-slate-700 truncate max-w-xs">
                  {googleFormsUrl || 'Chưa gắn link'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Footer Controls */}
        <div className="flex items-center justify-between pt-6 border-t border-indigo-100/60 mt-6">
          <Button
            variant="secondary"
            onClick={handleBack}
            disabled={currentStep === 1}
            size="sm"
          >
            <ChevronLeft className="w-4 h-4" />
            Quay lại
          </Button>

          {currentStep < 5 ? (
            <Button variant="primary" onClick={handleNext} size="sm" className="font-bold">
              Tiếp theo
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              variant="glow"
              onClick={handleSubmit}
              isLoading={isSubmitting}
              size="sm"
              className="font-bold"
            >
              <Sparkles className="w-4 h-4" />
              HOÀN TẤT & KHỞI TẠO GIẢI ĐẤU
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
