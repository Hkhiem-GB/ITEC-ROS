import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'vi' | 'en';

export interface Translations {
  // Navigation
  nav_dashboard: string;
  nav_tournaments: string;
  nav_participants: string;
  nav_teams: string;
  nav_randomizer: string;
  nav_matches: string;
  nav_standings: string;
  nav_archives: string;
  nav_profile: string;
  nav_settings: string;
  nav_operating_system: string;

  // Header
  header_system_online: string;
  header_google_forms: string;
  header_notifications: string;
  header_admin: string;
  header_head_of_ops: string;
  header_sync_tip: string;

  // Settings Page
  settings_title: string;
  settings_subtitle: string;
  settings_display_title: string;
  settings_display_subtitle: string;
  settings_display_windowed: string;
  settings_display_windowed_desc: string;
  settings_display_maximized: string;
  settings_display_maximized_desc: string;
  settings_display_fullscreen: string;
  settings_display_fullscreen_desc: string;
  settings_lang_title: string;
  settings_lang_subtitle: string;
  settings_lang_vi: string;
  settings_lang_en: string;
  settings_privacy_title: string;
  settings_privacy_standard: string;
  settings_privacy_rule1: string;
  settings_privacy_rule2: string;
  settings_privacy_rule3: string;
  settings_system_title: string;
  settings_app_name: string;
  settings_app_value: string;
  settings_version_label: string;
  settings_version_value: string;
  settings_arch_label: string;
  settings_arch_value: string;
  settings_styling_label: string;
  settings_styling_value: string;
  settings_brand_tagline: string;
  settings_release_badge: string;
  settings_reset_title: string;
  settings_reset_heading: string;
  settings_reset_desc: string;
  settings_reset_btn: string;
  settings_reset_success: string;

  // Profile Page
  profile_head_of_ops: string;
  profile_super_admin: string;
  profile_club: string;
  profile_member_since: string;
  profile_edit_btn: string;
  profile_cancel_edit: string;
  profile_change_pwd: string;
  profile_stat_tournaments: string;
  profile_stat_tournaments_val: string;
  profile_stat_tournaments_sub: string;
  profile_stat_tournaments_trend: string;
  profile_stat_teams: string;
  profile_stat_teams_val: string;
  profile_stat_teams_sub: string;
  profile_stat_teams_trend: string;
  profile_stat_matches: string;
  profile_stat_matches_val: string;
  profile_stat_matches_sub: string;
  profile_stat_matches_trend: string;
  profile_stat_privileges: string;
  profile_stat_privileges_val: string;
  profile_stat_privileges_sub: string;
  profile_stat_privileges_trend: string;
  profile_card_title: string;
  profile_card_subtitle: string;
  profile_editing_badge: string;
  profile_fullname_label: string;
  profile_email_label: string;
  profile_phone_label: string;
  profile_dept_label: string;
  profile_role_label: string;
  profile_bio_label: string;
  profile_save_btn: string;
  profile_security_title: string;
  profile_pwd_label: string;
  profile_pwd_status: string;
  profile_pwd_updated: string;
  profile_signout_btn: string;
  profile_info_personal: string;
  profile_info_organization: string;
  profile_more_actions: string;
}

const TRANSLATIONS: Record<Language, Translations> = {
  vi: {
    // Navigation
    nav_dashboard: 'Dashboard',
    nav_tournaments: 'Giải đấu',
    nav_participants: 'Tuyển thủ',
    nav_teams: 'Quản lý đội',
    nav_randomizer: 'Bốc thăm chia đội',
    nav_matches: 'Trận đấu & Tỷ số',
    nav_standings: 'Bảng xếp hạng',
    nav_archives: 'Lưu trữ giải',
    nav_profile: 'Trang cá nhân',
    nav_settings: 'Cài đặt',
    nav_operating_system: 'Hệ thống điều hành',

    // Header
    header_system_online: 'Hệ Thống Trực Tuyến',
    header_google_forms: 'Google Forms',
    header_notifications: 'Thông báo',
    header_admin: 'Quản Trị Viên',
    header_head_of_ops: 'Trưởng BTC',
    header_sync_tip: 'Vui lòng truy cập từng giải đấu để quản lý và đồng bộ Google Forms tương ứng.',

    // Settings Page
    settings_title: 'Cài Đặt Hệ Thống',
    settings_subtitle: 'Kiểm soát chế độ màn hình, ngôn ngữ hiển thị, lưu trữ cục bộ, chính sách dữ liệu và thông số vận hành.',
    settings_display_title: 'Chế Độ Màn Hình (Display Mode)',
    settings_display_subtitle: 'Tùy chỉnh không gian hiển thị cửa sổ ứng dụng ITECROS theo phong cách làm việc của bạn.',
    settings_display_windowed: 'Cửa sổ (Windowed)',
    settings_display_windowed_desc: 'Kích thước chuẩn 1440×900 dễ dàng đa nhiệm',
    settings_display_maximized: 'Phóng to (Maximized)',
    settings_display_maximized_desc: 'Mở rộng vừa vặn màn hình làm việc, giữ thanh tác vụ Windows',
    settings_display_fullscreen: 'Toàn màn hình (Fullscreen)',
    settings_display_fullscreen_desc: 'Không gian thi đấu không viền toàn diện (F11)',
    settings_lang_title: 'Ngôn Ngữ Ứng Dụng (Application Language)',
    settings_lang_subtitle: 'Lựa chọn ngôn ngữ hiển thị chính thức cho toàn bộ giao diện ITECROS. Chuyển đổi tức thì.',
    settings_lang_vi: 'Tiếng Việt',
    settings_lang_en: 'English (US)',
    settings_privacy_title: 'Nguyên Tắc Dữ Liệu & Bảo Vệ Quyền Riêng Tư Tuyển Thủ',
    settings_privacy_standard: 'Tiêu chuẩn dữ liệu tuyển thủ ITECROS:',
    settings_privacy_rule1: 'Chỉ sử dụng 2 trường định danh: Họ và tên tuyển thủ (fullName) & Vị trí thi đấu chiến thuật (position).',
    settings_privacy_rule2: 'Tuyệt đối không lưu trữ: Mã số sinh viên (MSSV), Số điện thoại cá nhân, Email riêng hoặc Game UID.',
    settings_privacy_rule3: 'Cấu hình Google Forms riêng: Mỗi giải đấu có một URL biểu mẫu Google Forms độc lập để tiếp nhận đăng ký của sinh viên.',
    settings_system_title: 'Thông Tin Nền Tảng (System Info)',
    settings_app_name: 'Ứng dụng',
    settings_app_value: 'ITECROS',
    settings_version_label: 'Phiên bản',
    settings_version_value: 'v2.6.0 (Neon Mists)',
    settings_arch_label: 'Kiến trúc',
    settings_arch_value: 'Electron + React 19',
    settings_styling_label: 'Giao diện',
    settings_styling_value: 'Tailwind CSS v4',
    settings_brand_tagline: 'Hệ thống quản lý đội hình và tổ chức giải đấu Esports chuyên nghiệp',
    settings_release_badge: 'Bản quyền phát hành 2026',
    settings_reset_title: 'Quản Lý Lưu Trữ & Đặt Lại Dữ Liệu',
    settings_reset_heading: 'Khôi phục dữ liệu mẫu ban đầu',
    settings_reset_desc: 'Xóa bỏ các chỉnh sửa cục bộ và nạp lại toàn bộ giải đấu, tuyển thủ, đội hình và kết quả mẫu v2.',
    settings_reset_btn: 'Khôi phục dữ liệu mẫu',
    settings_reset_success: 'Đã khôi phục toàn bộ dữ liệu mẫu ITECROS!',

    // Profile Page
    profile_head_of_ops: 'Trưởng Ban Tổ Chức (Head of Tournament Operations)',
    profile_super_admin: 'Super Admin',
    profile_club: 'CLB Tin Học & Thể Thao Điện Tử ITEC',
    profile_member_since: 'Thành viên từ: 09/2025',
    profile_edit_btn: 'Chỉnh sửa hồ sơ',
    profile_cancel_edit: 'Hủy chỉnh sửa',
    profile_change_pwd: 'Đổi mật khẩu',
    profile_stat_tournaments: 'Giải đấu phụ trách',
    profile_stat_tournaments_val: '6 Mùa',
    profile_stat_tournaments_sub: 'Free Fire & Liên Quân',
    profile_stat_tournaments_trend: '100% Hoàn thành',
    profile_stat_teams: 'Đội hình phân chia',
    profile_stat_teams_val: '42 Đội',
    profile_stat_teams_sub: 'Studio Bốc thăm',
    profile_stat_teams_trend: 'Cân bằng vai trò',
    profile_stat_matches: 'Trận đấu điều hành',
    profile_stat_matches_val: '158 Trận',
    profile_stat_matches_sub: 'Sinh tồn & Đối kháng',
    profile_stat_matches_trend: 'Xác thực Booyah',
    profile_stat_privileges: 'Quyền hạn hệ thống',
    profile_stat_privileges_val: 'Cấp độ 5',
    profile_stat_privileges_sub: 'Super Admin',
    profile_stat_privileges_trend: 'Root Access',
    profile_card_title: 'Hồ Sơ Cá Nhân Ban Tổ Chức',
    profile_card_subtitle: 'Thông tin đại diện quản trị viên khi điều hành giải đấu và xuất biên bản',
    profile_editing_badge: 'Đang chỉnh sửa',
    profile_fullname_label: 'Họ và tên',
    profile_email_label: 'Email liên hệ công việc',
    profile_phone_label: 'Số điện thoại khẩn cấp',
    profile_dept_label: 'Đơn vị / Câu lạc bộ chủ quản',
    profile_role_label: 'Chức danh trong Ban tổ chức',
    profile_bio_label: 'Ghi chú điều hành / Giới thiệu',
    profile_save_btn: 'Lưu thay đổi hồ sơ',
    profile_security_title: 'Bảo Mật Tài Khoản',
    profile_pwd_label: 'Mật khẩu quản trị',
    profile_pwd_status: 'Bảo vệ tốt',
    profile_pwd_updated: 'Cập nhật lần cuối: 15 ngày trước',
    profile_signout_btn: 'Đăng xuất tài khoản',
    profile_info_personal: 'Thông tin cá nhân & Liên hệ',
    profile_info_organization: 'Đơn vị & Vị trí điều hành',
    profile_more_actions: 'Tùy chọn tài khoản',
  },
  en: {
    // Navigation
    nav_dashboard: 'Dashboard',
    nav_tournaments: 'Tournaments',
    nav_participants: 'Participants',
    nav_teams: 'Teams',
    nav_randomizer: 'Team Draw',
    nav_matches: 'Matches & Scores',
    nav_standings: 'Standings',
    nav_archives: 'Archives',
    nav_profile: 'Profile',
    nav_settings: 'Settings',
    nav_operating_system: 'Operating System',

    // Header
    header_system_online: 'System Online',
    header_google_forms: 'Google Forms',
    header_notifications: 'Notifications',
    header_admin: 'Administrator',
    header_head_of_ops: 'Head of Ops',
    header_sync_tip: 'Please navigate to each individual tournament to manage and sync Google Forms.',

    // Settings Page
    settings_title: 'System Settings',
    settings_subtitle: 'Manage display mode, application language, local storage, participant privacy standards, and platform settings.',
    settings_display_title: 'Display Mode',
    settings_display_subtitle: 'Customize the ITECROS application window display space for your workspace.',
    settings_display_windowed: 'Windowed',
    settings_display_windowed_desc: 'Standard 1440×900 window for easy multitasking',
    settings_display_maximized: 'Maximized',
    settings_display_maximized_desc: 'Expanded to fit workspace, keeps Windows Taskbar',
    settings_display_fullscreen: 'Fullscreen',
    settings_display_fullscreen_desc: 'Immersive borderless tournament view (F11)',
    settings_lang_title: 'Application Language',
    settings_lang_subtitle: 'Select the official display language for the entire ITECROS interface. Switches immediately.',
    settings_lang_vi: 'Tiếng Việt (Vietnamese)',
    settings_lang_en: 'English (US)',
    settings_privacy_title: 'Participant Data Standards & Privacy Policy',
    settings_privacy_standard: 'ITECROS Participant Data Standard:',
    settings_privacy_rule1: 'Only store 2 identifier fields: Participant Full Name (fullName) & Tactical Position (position).',
    settings_privacy_rule2: 'Strictly forbidden: Student ID (MSSV), Personal Phone Number, Private Email, or Game UID.',
    settings_privacy_rule3: 'Dedicated Google Forms: Each tournament connects to an isolated Google Forms URL to collect student registrations.',
    settings_system_title: 'Platform Information (System Info)',
    settings_app_name: 'Application',
    settings_app_value: 'ITECROS',
    settings_version_label: 'Version',
    settings_version_value: 'v2.6.0 (Neon Mists)',
    settings_arch_label: 'Architecture',
    settings_arch_value: 'Electron + React 19',
    settings_styling_label: 'Styling',
    settings_styling_value: 'Tailwind CSS v4',
    settings_brand_tagline: 'Professional Esports Team & Tournament Management System',
    settings_release_badge: 'Official Release 2026',
    settings_reset_title: 'Storage Management & Data Reset',
    settings_reset_heading: 'Restore Initial Sample Data',
    settings_reset_desc: 'Clear local modifications and reload all sample tournaments, participants, teams, and match results.',
    settings_reset_btn: 'Restore Sample Data',
    settings_reset_success: 'All ITECROS sample data has been restored!',

    // Profile Page
    profile_head_of_ops: 'Head of Tournament Operations',
    profile_super_admin: 'Super Admin',
    profile_club: 'ITEC Informatics & Esports Club',
    profile_member_since: 'Member since: 09/2025',
    profile_edit_btn: 'Edit Profile',
    profile_cancel_edit: 'Cancel Edit',
    profile_change_pwd: 'Change Password',
    profile_stat_tournaments: 'Tournaments Managed',
    profile_stat_tournaments_val: '6 Seasons',
    profile_stat_tournaments_sub: 'Free Fire & AOV',
    profile_stat_tournaments_trend: '100% Completed',
    profile_stat_teams: 'Teams Formed',
    profile_stat_teams_val: '42 Teams',
    profile_stat_teams_sub: 'Randomizer Studio',
    profile_stat_teams_trend: 'Role Balanced',
    profile_stat_matches: 'Matches Supervised',
    profile_stat_matches_val: '158 Matches',
    profile_stat_matches_sub: 'Battle Royale & Versus',
    profile_stat_matches_trend: 'Booyah Verified',
    profile_stat_privileges: 'System Privileges',
    profile_stat_privileges_val: 'Level 5',
    profile_stat_privileges_sub: 'Super Admin',
    profile_stat_privileges_trend: 'Root Access',
    profile_card_title: 'Tournament Organizer Profile',
    profile_card_subtitle: 'Representative administrator information for tournament operations and official reports',
    profile_editing_badge: 'Editing Profile',
    profile_fullname_label: 'Full Name',
    profile_email_label: 'Work Contact Email',
    profile_phone_label: 'Emergency Phone Number',
    profile_dept_label: 'Managing Organization / Club',
    profile_role_label: 'Title in Tournament Committee',
    profile_bio_label: 'Operational Notes / Bio',
    profile_save_btn: 'Save Profile Changes',
    profile_security_title: 'Account Security',
    profile_pwd_label: 'Admin Password',
    profile_pwd_status: 'Protected',
    profile_pwd_updated: 'Last updated: 15 days ago',
    profile_signout_btn: 'Sign Out Account',
    profile_info_personal: 'Personal & Contact Information',
    profile_info_organization: 'Organization & Role Details',
    profile_more_actions: 'Account Options',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'itecros_language';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'vi' || saved === 'en') return saved;
    } catch {
      // Fallback
    }
    return 'vi';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: TRANSLATIONS[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
