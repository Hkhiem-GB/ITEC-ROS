import React, { useState, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  User,
  ShieldCheck,
  Mail,
  Phone,
  Building,
  Calendar,
  Key,
  Trophy,
  Users,
  Swords,
  Shield,
  Edit3,
  Save,
  LogOut,
  MoreVertical,
  X,
  FileText,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { DropdownPortal } from '@/components/ui/select/DropdownPortal';

export function ProfilePage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  // Profile Form State
  const [fullName, setFullName] = useState('Quản Trị Viên');
  const [email, setEmail] = useState('admin@itecros.esports.vn');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('CLB Thể Thao Điện Tử ITEC');
  const [roleTitle, setRoleTitle] = useState('Trưởng Ban Tổ Chức (Head of Tournament Operations)');
  const [bio, setBio] = useState(
    'Chịu trách nhiệm thiết kế thể thức thi đấu, vận hành bốc thăm chia đội ngẫu nhiên và giám sát kết quả thi đấu Free Fire và Liên Quân Mobile.'
  );

  // Edit State
  const [isEditing, setIsEditing] = useState(false);

  // 3-dots Menu State
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Password Modal State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
    toast.success('Đã lưu thông tin hồ sơ Ban tổ chức thành công!');
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Vui lòng điền đầy đủ các trường mật khẩu.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu mới và xác nhận mật khẩu không trùng khớp.');
      return;
    }
    toast.success('Đã cập nhật mật khẩu quản trị viên mới!');
    setIsPasswordModalOpen(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* 1. HERO HEADER PROFILE CARD */}
      <div className="relative overflow-hidden rounded-3xl p-6 md:p-8 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-[0_16px_40px_rgba(99,102,241,0.35)]">
        {/* Soft Ambient Aurora Mist Circles */}
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-cyan-400/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-pink-400/30 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Left: Avatar & Identity Details */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            {/* Glowing Avatar */}
            <div className="relative">
              <div className="w-22 h-22 rounded-3xl bg-gradient-to-tr from-amber-300 via-rose-400 to-indigo-300 p-1 shadow-xl ring-4 ring-white/30">
                <div className="w-full h-full rounded-[22px] bg-slate-950/80 backdrop-blur-md flex items-center justify-center text-white font-black text-2xl">
                  QTV
                </div>
              </div>
              <span className="absolute bottom-1 right-1 w-4.5 h-4.5 rounded-full bg-emerald-400 border-2 border-slate-900 shadow-[0_0_12px_rgba(52,211,153,0.9)] animate-pulse" />
            </div>

            {/* Profile Identity Details */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <h2 className="text-2xl font-black tracking-tight">{fullName}</h2>
                <Badge className="bg-emerald-400/25 text-emerald-100 border-emerald-300/40 text-[11px] font-bold">
                  {t.profile_super_admin}
                </Badge>
              </div>

              <p className="text-xs font-semibold text-indigo-100 flex items-center justify-center sm:justify-start gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                {roleTitle}
              </p>

              <p className="text-xs text-purple-100/90 flex items-center justify-center sm:justify-start gap-2 pt-0.5">
                <span>{department}</span>
                <span>•</span>
                <span className="flex items-center gap-1 font-mono text-[11px]">
                  <Calendar className="w-3 h-3" /> {t.profile_member_since}
                </span>
              </p>
            </div>
          </div>

          {/* Right: Consolidated 3-dots Menu Button */}
          <div className="relative self-end md:self-center">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="w-10 h-10 rounded-2xl bg-white/20 hover:bg-white/30 active:scale-95 text-white flex items-center justify-center backdrop-blur-md border border-white/30 shadow-md transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/50"
              title={t.profile_more_actions}
              aria-label={t.profile_more_actions}
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {/* Dropdown Menu Rendered via DropdownPortal */}
            <DropdownPortal
              isOpen={isMenuOpen}
              onClose={() => setIsMenuOpen(false)}
              triggerRef={menuButtonRef}
              matchTriggerWidth={false}
              minWidth={224}
              align="right"
              className="p-1.5"
            >
              {/* 1. Edit Profile / Cancel Edit */}
              <button
                type="button"
                onClick={() => {
                  setIsEditing(!isEditing);
                  setIsMenuOpen(false);
                  if (!isEditing) {
                    toast.info('Đã bật chế độ chỉnh sửa hồ sơ.');
                  }
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/80 transition-all cursor-pointer"
              >
                {isEditing ? (
                  <>
                    <X className="w-4 h-4 text-slate-500" />
                    <span>{t.profile_cancel_edit}</span>
                  </>
                ) : (
                  <>
                    <Edit3 className="w-4 h-4 text-indigo-600" />
                    <span>{t.profile_edit_btn}</span>
                  </>
                )}
              </button>

              {/* 2. Change Password */}
              <button
                type="button"
                onClick={() => {
                  setIsPasswordModalOpen(true);
                  setIsMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-purple-600 hover:bg-purple-50/80 transition-all cursor-pointer"
              >
                <Key className="w-4 h-4 text-purple-600" />
                <span>{t.profile_change_pwd}</span>
              </button>

              <div className="my-1 border-t border-slate-100" />

              {/* 3. Sign Out */}
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  toast.info('Đã đăng xuất khỏi phiên làm việc.');
                  navigate('/login');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50/90 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-rose-600" />
                <span>{t.profile_signout_btn}</span>
              </button>
            </DropdownPortal>
          </div>
        </div>
      </div>

      {/* 2. OPERATOR METRICS (4 NEON STAT CARDS - COMPACT & CLEAN) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          title={t.profile_stat_tournaments}
          value={t.profile_stat_tournaments_val}
          subtitle={t.profile_stat_tournaments_sub}
          icon={<Trophy className="w-4.5 h-4.5" />}
          trend={{ value: '100%', isPositive: true }}
          colorScheme="indigo"
        />
        <StatCard
          title={t.profile_stat_teams}
          value={t.profile_stat_teams_val}
          subtitle={t.profile_stat_teams_sub}
          icon={<Users className="w-4.5 h-4.5" />}
          trend={{ value: 'Studio', isPositive: true }}
          colorScheme="cyan"
        />
        <StatCard
          title={t.profile_stat_matches}
          value={t.profile_stat_matches_val}
          subtitle={t.profile_stat_matches_sub}
          icon={<Swords className="w-4.5 h-4.5" />}
          trend={{ value: 'Booyah', isPositive: true }}
          colorScheme="coral"
        />
        <StatCard
          title={t.profile_stat_privileges}
          value={t.profile_stat_privileges_val}
          subtitle={t.profile_stat_privileges_sub}
          icon={<Shield className="w-4.5 h-4.5" />}
          trend={{ value: 'Root', isPositive: true }}
          colorScheme="emerald"
        />
      </div>

      {/* 3. PROFILE DETAILS FORM (FULL-WIDTH 2-COLUMN LAYOUT) */}
      <Card className="bg-gradient-to-br from-indigo-50/80 via-purple-50/60 to-cyan-50/50 backdrop-blur-2xl border border-indigo-200/80 shadow-[0_8px_32px_rgba(99,102,241,0.08)] overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
        <CardHeader className="p-6 pb-4 border-b border-indigo-100/70 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-600" />
              {t.profile_card_title}
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.profile_card_subtitle}
            </p>
          </div>
          {isEditing ? (
            <Badge className="bg-indigo-600 text-white text-[10px] font-bold shadow-xs">
              {t.profile_editing_badge}
            </Badge>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{t.profile_super_admin}</span>
            </div>
          )}
        </CardHeader>

        <CardContent className="p-6">
          <form onSubmit={handleSaveProfile} className="space-y-6">
            {/* 2-Column Balanced Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Column 1: Personal & Contact Information */}
              <div className="space-y-4 p-5 rounded-2xl bg-white/75 backdrop-blur-md border border-indigo-100/90 shadow-2xs">
                <div className="flex items-center gap-2 pb-2.5 border-b border-indigo-100/70">
                  <User className="w-4 h-4 text-indigo-600" />
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    {t.profile_info_personal}
                  </h4>
                </div>

                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-indigo-600" />
                    {t.profile_fullname_label}
                  </label>
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    disabled={!isEditing}
                    className={!isEditing ? 'bg-white/80 text-slate-800 font-semibold border-slate-200/80 shadow-none' : 'border-indigo-300 focus:ring-indigo-500/20'}
                    required
                  />
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-blue-600" />
                    {t.profile_email_label}
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={!isEditing}
                    className={!isEditing ? 'bg-white/80 text-slate-800 font-semibold border-slate-200/80 shadow-none' : 'border-indigo-300 focus:ring-indigo-500/20'}
                    required
                  />
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    {t.profile_phone_label}
                  </label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={!isEditing}
                    placeholder={!isEditing && !phone ? 'Chưa cập nhật' : 'Ví dụ: 0912 345 678'}
                    className={!isEditing ? 'bg-white/80 text-slate-800 font-semibold border-slate-200/80 shadow-none' : 'border-indigo-300 focus:ring-indigo-500/20'}
                  />
                </div>
              </div>

              {/* Column 2: Organization & Operations */}
              <div className="space-y-4 p-5 rounded-2xl bg-white/75 backdrop-blur-md border border-purple-100/90 shadow-2xs">
                <div className="flex items-center gap-2 pb-2.5 border-b border-purple-100/70">
                  <Building className="w-4 h-4 text-purple-600" />
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    {t.profile_info_organization}
                  </h4>
                </div>

                {/* Department / Club */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-purple-600" />
                    {t.profile_dept_label}
                  </label>
                  <Input
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    disabled={!isEditing}
                    className={!isEditing ? 'bg-white/80 text-slate-800 font-semibold border-slate-200/80 shadow-none' : 'border-purple-300 focus:ring-purple-500/20'}
                  />
                </div>

                {/* Role Title in Committee */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                    {t.profile_role_label}
                  </label>
                  <Input
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    disabled={!isEditing}
                    className={!isEditing ? 'bg-white/80 text-slate-800 font-semibold border-slate-200/80 shadow-none' : 'border-purple-300 focus:ring-purple-500/20'}
                  />
                </div>

                {/* Operational Bio / Notes */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    {t.profile_bio_label}
                  </label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    disabled={!isEditing}
                    className="w-full text-xs rounded-xl border border-slate-200/80 bg-white/80 p-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all disabled:opacity-90 leading-relaxed resize-none shadow-none"
                  />
                </div>
              </div>
            </div>

            {/* Editing Action Bar */}
            {isEditing && (
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-indigo-100">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsEditing(false)}
                  className="text-xs font-semibold cursor-pointer"
                >
                  {t.profile_cancel_edit}
                </Button>
                <Button type="submit" variant="aurora" size="sm" className="text-xs font-bold shadow-md cursor-pointer">
                  <Save className="w-3.5 h-3.5" />
                  {t.profile_save_btn}
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* 4. APP VERSION BADGE AT BOTTOM-RIGHT */}
      <div className="flex items-center justify-end pt-1 pb-4">
        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white/75 backdrop-blur-md border border-indigo-100/90 shadow-2xs text-xs text-slate-500 font-medium hover:bg-white/95 hover:border-indigo-200 transition-all select-none">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
          <span className="font-bold text-slate-800 tracking-wide">ITECROS</span>
          <span className="text-slate-300">•</span>
          <span className="text-indigo-600 font-semibold">v2.6.0 (Neon Mists)</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-400 font-mono text-[11px]">Build 2026.11</span>
        </div>
      </div>

      {/* CHANGE PASSWORD DIALOG */}
      <Dialog
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title="Đổi Mật Khẩu Quản Trị Viên"
        description="Nhập mật khẩu cũ và thiết lập mật khẩu mới an toàn cho tài khoản Trưởng Ban Tổ Chức."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setIsPasswordModalOpen(false)}>
              Hủy
            </Button>
            <Button variant="aurora" size="sm" onClick={handleChangePassword}>
              Cập nhật mật khẩu
            </Button>
          </div>
        }
      >
        <div className="py-2 space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Mật khẩu hiện tại (*)</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Mật khẩu mới (*)</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Xác nhận mật khẩu mới (*)</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
