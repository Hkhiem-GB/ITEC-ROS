import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@itecros.gg');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      toast.success('Đăng nhập thành công! Chào mừng Quản trị viên.');
      navigate('/dashboard');
    }, 500);
  };

  return (
    <div className="relative min-h-screen w-screen flex items-center justify-center bg-gradient-to-br from-[#EAEFFE] via-[#F3EDFB] to-[#E9F6FB] p-6 overflow-hidden select-none">
      {/* Living Multi-Hue Aurora Neon Mist Orbs */}
      <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-gradient-to-tr from-indigo-500/25 via-purple-500/20 to-pink-500/15 rounded-full blur-[90px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[600px] h-[600px] bg-gradient-to-bl from-cyan-400/25 via-blue-500/18 to-transparent rounded-full blur-[90px] pointer-events-none" />

      <div className="relative w-full max-w-md rounded-3xl border border-indigo-200/90 bg-gradient-to-br from-white/90 via-indigo-50/80 to-purple-50/70 p-8 shadow-[0_16px_50px_rgba(99,102,241,0.22)] backdrop-blur-2xl">
        <div className="h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full mb-6" />

        {/* Top Logo & Title */}
        <div className="flex flex-col items-center text-center space-y-4 mb-6">
          <Logo size="lg" />
          <div className="space-y-1">
            <h2 className="text-xl font-black tracking-tight text-slate-900">
              Đăng Nhập Quản Trị Viên
            </h2>
            <p className="text-xs text-slate-500">
              Hệ thống quản lý đội hình & tổ chức giải đấu Esports
            </p>
          </div>
        </div>

        {/* Demo environment note */}
        <div className="mb-6 rounded-2xl bg-gradient-to-r from-indigo-100/90 to-purple-100/80 border border-indigo-200/90 p-3.5 flex items-start gap-2.5 shadow-2xs">
          <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <div className="text-[11px] text-slate-600 space-y-0.5">
            <p className="font-bold text-indigo-950">Môi trường thử nghiệm giao diện</p>
            <p className="text-slate-600">
              Bấm "Đăng nhập" để truy cập ngay vào hệ thống điều hành ITECROS.
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Tài khoản / Email BTC
            </label>
            <Input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@itecros.gg"
              icon={<Mail className="w-4 h-4 text-slate-400" />}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Mật khẩu
            </label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                icon={<Lock className="w-4 h-4 text-slate-400" />}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="rounded border-slate-300 text-indigo-600 focus:ring-0"
              />
              <span>Ghi nhớ phiên làm việc</span>
            </label>
            <span className="text-indigo-600 hover:underline cursor-pointer font-medium">
              Quên mật khẩu?
            </span>
          </div>

          <Button
            type="submit"
            variant="glow"
            className="w-full mt-4 h-10 text-sm font-bold"
            isLoading={isLoading}
          >
            ĐĂNG NHẬP VÀO HỆ THỐNG
          </Button>
        </form>

        {/* Footer info */}
        <div className="mt-8 text-center text-[10px] text-slate-400 font-mono">
          ITECROS Desktop v2.0 • Modern Desktop Architecture
        </div>
      </div>
    </div>
  );
}
