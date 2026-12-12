import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/common/Logo';
import { useLanguage } from '@/contexts/LanguageContext';
import { mockStorage } from '@/services/mockStorage';
import { WindowDisplayMode } from '@/types';
import {
  Settings,
  RefreshCcw,
  ShieldCheck,
  Monitor,
  FileSpreadsheet,
  Globe,
  Check,
  AppWindow,
  Maximize2,
  Expand,
  Cpu,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function SettingsPage() {
  const { language, setLanguage, t } = useLanguage();

  // Display Mode State
  const [displayMode, setDisplayMode] = useState<WindowDisplayMode>(() => {
    try {
      const saved = localStorage.getItem('itecros_display_mode');
      if (saved === 'windowed' || saved === 'maximized' || saved === 'fullscreen') {
        return saved as WindowDisplayMode;
      }
    } catch {
      // ignore
    }
    return 'maximized';
  });

  // Sync initial window mode from Electron if running in desktop shell
  useEffect(() => {
    if (window.itecrosDesktop?.getWindowMode) {
      window.itecrosDesktop.getWindowMode().then((mode) => {
        if (mode) setDisplayMode(mode);
      });
    }
  }, []);

  const handleSetDisplayMode = (mode: WindowDisplayMode) => {
    setDisplayMode(mode);
    try {
      localStorage.setItem('itecros_display_mode', mode);
    } catch {
      // ignore
    }

    // Call Electron IPC if available
    if (window.itecrosDesktop?.setWindowMode) {
      window.itecrosDesktop.setWindowMode(mode);
    } else {
      // Fallback in web browser
      if (mode === 'fullscreen') {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } else {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      }
    }

    const labels: Record<WindowDisplayMode, string> = {
      windowed: t.settings_display_windowed,
      maximized: t.settings_display_maximized,
      fullscreen: t.settings_display_fullscreen,
    };
    toast.success(`Đã chuyển sang chế độ ${labels[mode]}!`);
  };

  const handleResetData = () => {
    mockStorage.resetAll();
    toast.success(t.settings_reset_success);
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-6">
      {/* Page Hero Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/8 to-cyan-500/10 backdrop-blur-xl border border-indigo-200/70 shadow-xs relative overflow-hidden">
        <div className="relative z-10 space-y-1">
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-600" />
            {t.settings_title}
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            {t.settings_subtitle}
          </p>
        </div>
      </div>

      {/* 1. DISPLAY MODE (CHẾ ĐỘ MÀN HÌNH) */}
      <Card className="glass-surface border border-indigo-100/80 shadow-xs p-5 sm:p-6 space-y-3.5">
        <div className="space-y-1">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Monitor className="w-4 h-4 text-indigo-600" />
            {t.settings_display_title}
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            {t.settings_display_subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-0.5">
          {/* Option 1: Windowed */}
          <button
            type="button"
            onClick={() => handleSetDisplayMode('windowed')}
            className={cn(
              'flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer text-left',
              displayMode === 'windowed'
                ? 'border-indigo-500 bg-gradient-to-r from-indigo-50/90 to-purple-50/70 shadow-sm ring-2 ring-indigo-300/40'
                : 'border-slate-200/80 bg-white/70 hover:border-indigo-200 hover:bg-white shadow-2xs'
            )}
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                  displayMode === 'windowed'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-indigo-50 text-indigo-600'
                )}
              >
                <AppWindow className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">
                  {t.settings_display_windowed}
                </h4>
                <p className="text-[11px] text-slate-500">
                  {t.settings_display_windowed_desc}
                </p>
              </div>
            </div>
            {displayMode === 'windowed' && (
              <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs ml-2">
                <Check className="w-3 h-3 font-bold" />
              </div>
            )}
          </button>

          {/* Option 2: Maximized */}
          <button
            type="button"
            onClick={() => handleSetDisplayMode('maximized')}
            className={cn(
              'flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer text-left',
              displayMode === 'maximized'
                ? 'border-indigo-500 bg-gradient-to-r from-indigo-50/90 to-purple-50/70 shadow-sm ring-2 ring-indigo-300/40'
                : 'border-slate-200/80 bg-white/70 hover:border-indigo-200 hover:bg-white shadow-2xs'
            )}
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                  displayMode === 'maximized'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-purple-50 text-purple-600'
                )}
              >
                <Maximize2 className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">
                  {t.settings_display_maximized}
                </h4>
                <p className="text-[11px] text-slate-500">
                  {t.settings_display_maximized_desc}
                </p>
              </div>
            </div>
            {displayMode === 'maximized' && (
              <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs ml-2">
                <Check className="w-3 h-3 font-bold" />
              </div>
            )}
          </button>

          {/* Option 3: Fullscreen */}
          <button
            type="button"
            onClick={() => handleSetDisplayMode('fullscreen')}
            className={cn(
              'flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer text-left',
              displayMode === 'fullscreen'
                ? 'border-indigo-500 bg-gradient-to-r from-indigo-50/90 to-purple-50/70 shadow-sm ring-2 ring-indigo-300/40'
                : 'border-slate-200/80 bg-white/70 hover:border-indigo-200 hover:bg-white shadow-2xs'
            )}
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                  displayMode === 'fullscreen'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-cyan-50 text-cyan-600'
                )}
              >
                <Expand className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">
                  {t.settings_display_fullscreen}
                </h4>
                <p className="text-[11px] text-slate-500">
                  {t.settings_display_fullscreen_desc}
                </p>
              </div>
            </div>
            {displayMode === 'fullscreen' && (
              <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs ml-2">
                <Check className="w-3 h-3 font-bold" />
              </div>
            )}
          </button>
        </div>
      </Card>

      {/* 2. LANGUAGE SETTINGS (NGÔN NGỮ ỨNG DỤNG) */}
      <Card className="glass-surface border border-indigo-100/80 shadow-xs p-5 sm:p-6 space-y-3.5">
        <div className="space-y-1">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Globe className="w-4 h-4 text-indigo-600" />
            {t.settings_lang_title}
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            {t.settings_lang_subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-0.5">
          {/* Vietnamese Option */}
          <button
            type="button"
            onClick={() => {
              setLanguage('vi');
              toast.success('Đã chuyển ngôn ngữ sang Tiếng Việt!');
            }}
            className={cn(
              'flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer text-left',
              language === 'vi'
                ? 'border-indigo-500 bg-gradient-to-r from-indigo-50/90 to-purple-50/70 shadow-sm ring-2 ring-indigo-300/40'
                : 'border-slate-200/80 bg-white/70 hover:border-indigo-200 hover:bg-white shadow-2xs'
            )}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl select-none">🇻🇳</span>
              <div>
                <h4 className="text-xs font-bold text-slate-900">{t.settings_lang_vi}</h4>
                <p className="text-[11px] text-slate-500">Giao diện Tiếng Việt chuẩn hóa</p>
              </div>
            </div>
            {language === 'vi' && (
              <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Check className="w-3 h-3 font-bold" />
              </div>
            )}
          </button>

          {/* English (US) Option */}
          <button
            type="button"
            onClick={() => {
              setLanguage('en');
              toast.success('Switched language to English (US)!');
            }}
            className={cn(
              'flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer text-left',
              language === 'en'
                ? 'border-indigo-500 bg-gradient-to-r from-indigo-50/90 to-purple-50/70 shadow-sm ring-2 ring-indigo-300/40'
                : 'border-slate-200/80 bg-white/70 hover:border-indigo-200 hover:bg-white shadow-2xs'
            )}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl select-none">🇺🇸</span>
              <div>
                <h4 className="text-xs font-bold text-slate-900">{t.settings_lang_en}</h4>
                <p className="text-[11px] text-slate-500">Standard English interface</p>
              </div>
            </div>
            {language === 'en' && (
              <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Check className="w-3 h-3 font-bold" />
              </div>
            )}
          </button>
        </div>
      </Card>

      {/* 3. GOOGLE FORMS & PRIVACY POLICY */}
      <Card className="glass-surface border border-indigo-100/80 shadow-xs p-5 sm:p-6 space-y-3">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          {t.settings_privacy_title}
        </h3>

        <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-50/80 to-teal-50/50 border border-emerald-200/80 space-y-2">
          <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            {t.settings_privacy_standard}
          </h4>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600">
            <li>{t.settings_privacy_rule1}</li>
            <li>{t.settings_privacy_rule2}</li>
            <li>{t.settings_privacy_rule3}</li>
          </ul>
        </div>
      </Card>

      {/* 4. SYSTEM INFORMATION & BRAND */}
      <Card className="glass-surface border border-indigo-100/80 shadow-xs p-5 sm:p-6 space-y-4">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <Cpu className="w-4 h-4 text-indigo-600" />
          {t.settings_system_title}
        </h3>

        {/* Brand Showcase Banner: Only Primary Logo */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-indigo-50/80 via-purple-50/50 to-white/90 border border-indigo-200/80 shadow-2xs">
          <div className="space-y-1.5 text-center sm:text-left">
            <Logo size="md" />
            <p className="text-xs text-slate-500 font-medium">
              {t.settings_brand_tagline}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-3 py-1 rounded-lg text-xs font-bold bg-white text-indigo-700 border border-indigo-200 shadow-2xs">
              {t.settings_release_badge}
            </span>
          </div>
        </div>

        {/* Platform Spec Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-indigo-50/40 border border-indigo-100/80 space-y-1">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">
              {t.settings_app_name}
            </span>
            <span className="font-bold text-slate-900 text-sm">
              {t.settings_app_value}
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-purple-50/40 border border-purple-100/80 space-y-1">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">
              {t.settings_version_label}
            </span>
            <span className="font-bold text-slate-900">
              {t.settings_version_value}
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-cyan-50/40 border border-cyan-100/80 space-y-1">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">
              {t.settings_arch_label}
            </span>
            <span className="font-bold text-slate-900">
              {t.settings_arch_value}
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-50/40 border border-emerald-100/80 space-y-1">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">
              {t.settings_styling_label}
            </span>
            <span className="font-bold text-slate-900">
              {t.settings_styling_value}
            </span>
          </div>
        </div>
      </Card>

      {/* 5. STORAGE & DATA RESET */}
      <Card className="glass-surface border border-rose-200/80 shadow-xs p-5 sm:p-6 space-y-3">
        <h3 className="text-xs font-bold text-rose-600 uppercase tracking-wider flex items-center gap-2">
          <RefreshCcw className="w-4 h-4 text-rose-500" />
          {t.settings_reset_title}
        </h3>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-900">
              {t.settings_reset_heading}
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              {t.settings_reset_desc}
            </p>
          </div>

          <Button
            variant="danger"
            size="sm"
            onClick={handleResetData}
            className="text-xs font-bold shrink-0 shadow-sm cursor-pointer"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            {t.settings_reset_btn}
          </Button>
        </div>
      </Card>
    </div>
  );
}
