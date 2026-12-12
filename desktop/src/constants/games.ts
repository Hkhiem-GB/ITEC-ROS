import { GameDefinition } from '@/types';

const base = import.meta.env.BASE_URL || './';
const normalizedBase = base.endsWith('/') ? base : `${base}/`;

export const SUPPORTED_GAMES: GameDefinition[] = [
  {
    id: 'free_fire',
    name: 'Garena Free Fire',
    shortName: 'Free Fire',
    publisher: 'Garena',
    accentColor: '#DC2626',
    themeClass: 'theme-freefire',
    imgLogo: `${normalizedBase}freefire/free-fire-img-logo.jpg`,
    nameLogo: `${normalizedBase}freefire/free-fire-name-logo.jpg`,
    modes: [
      {
        id: 'BATTLE_ROYALE',
        name: 'Sinh Tồn (Battle Royale)',
        shortName: 'Sinh Tồn',
        description: 'Phòng đấu sinh tồn 12 đội Squad 4 người. Điểm = Điểm Hạng (Top 1=12đ) + Kill (1đ/kill).',
        teamFormat: 'TEAM_4',
        teamSize: 4,
        supportedStages: ['Vòng Bảng', 'Vòng Chung Kết', 'Bảng Xếp Hạng'],
      },
      {
        id: 'CLASH_SQUAD',
        name: 'Tử Chiến (Clash Squad)',
        shortName: 'Tử Chiến',
        description: 'Thể thức thi đấu đối kháng trực tiếp 4v4 theo các hiệp đấu BO1, BO3, BO5.',
        teamFormat: 'TEAM_4',
        teamSize: 4,
        supportedStages: ['Vòng Bảng', 'Swiss', 'Tứ Kết', 'Bán Kết', 'Chung Kết'],
      },
    ],
    roles: [
      {
        key: 'RUSHER',
        name: 'Tiên phong',
        shortName: 'RUSH',
        description: 'Cận chiến, mở giao tranh, đột kích vị trí địch',
        color: '#DC2626',
        badgeBg: '#FEE2E2',
        badgeBorder: '#FCA5A5',
      },
      {
        key: 'SNIPER',
        name: 'Xạ thủ',
        shortName: 'SNIP',
        description: 'Tấn công tầm xa, giữ vị trí bao quát cao điểm',
        color: '#D97706',
        badgeBg: '#FEF3C7',
        badgeBorder: '#FCD34D',
      },
      {
        key: 'SUPPORT',
        name: 'Hỗ trợ',
        shortName: 'SUPP',
        description: 'Trinh sát, hỗ trợ hỏa lực, bảo hộ và cứu đồng đội',
        color: '#059669',
        badgeBg: '#D1FAE5',
        badgeBorder: '#6EE7B7',
      },
      {
        key: 'BOMBER',
        name: 'Bomber',
        shortName: 'BOMB',
        description: 'Sử dụng lựu đạn, phá hủy công sự và góc nấp',
        color: '#EA580C',
        badgeBg: '#FFEDD5',
        badgeBorder: '#FDBA74',
      },
    ],
  },
  {
    id: 'lien_quan',
    name: 'Liên Quân Mobile',
    shortName: 'Liên Quân',
    publisher: 'Garena',
    accentColor: '#7C3AED',
    themeClass: 'theme-lienquan',
    imgLogo: `${normalizedBase}lienquan/lien-quan-mobile-img-logo.png`,
    nameLogo: `${normalizedBase}lienquan/lien-quan-mobile-name-logo.jpg`,
    modes: [
      {
        id: 'STANDARD_5V5',
        name: 'Đấu Trường 5v5 Chuẩn',
        shortName: '5v5 MOBA',
        description: 'Thể thức MOBA truyền thống 5v5 với đầy đủ 5 vị trí chiến thuật đường Caesar, Rừng, Mid, Rồng, Trợ thủ.',
        teamFormat: 'TEAM_5',
        teamSize: 5,
        supportedStages: ['Vòng Bảng', 'Swiss', 'Tứ Kết', 'Bán Kết', 'Chung Kết'],
      },
    ],
    roles: [
      {
        key: 'CAESAR',
        name: 'Đường Caesar',
        shortName: 'DS',
        description: 'Đấu sĩ solo càn quét, kiểm soát đường Tà thần',
        color: '#DB2777',
        badgeBg: '#FCE7F3',
        badgeBorder: '#F9A8D4',
      },
      {
        key: 'JUNGLE',
        name: 'Đi rừng',
        shortName: 'RỪNG',
        description: 'Sát thủ cơ động gank sớm, ăn rồng và mục tiêu lớn',
        color: '#7C3AED',
        badgeBg: '#EDE9FE',
        badgeBorder: '#C4B5FD',
      },
      {
        key: 'MID',
        name: 'Đường giữa',
        shortName: 'MID',
        description: 'Pháp sư khống chế diện rộng và sốc sát thương phép thuật',
        color: '#0284C7',
        badgeBg: '#E0F2FE',
        badgeBorder: '#7DD3FC',
      },
      {
        key: 'DRAGON',
        name: 'Đường Rồng / AD',
        shortName: 'AD',
        description: 'Xạ thủ hỏa lực vật lý chủ lực cuối trận',
        color: '#CA8A04',
        badgeBg: '#FEF9C3',
        badgeBorder: '#FDE047',
      },
      {
        key: 'SUPPORT',
        name: 'Trợ thủ / Roam',
        shortName: 'SP',
        description: 'Đỡ đòn, bao quát bản đồ, mở giao tranh và bảo kê chủ lực',
        color: '#059669',
        badgeBg: '#D1FAE5',
        badgeBorder: '#6EE7B7',
      },
    ],
  },
];

export function getGameById(id: string): GameDefinition | undefined {
  return SUPPORTED_GAMES.find((g) => g.id === id);
}

export function getRoleMeta(gameId: string, roleKey: string) {
  const game = getGameById(gameId);
  return game?.roles.find((r) => r.key === roleKey);
}

export function getGameLogos(gameId?: string) {
  if (gameId === 'free_fire') {
    return {
      imgLogo: `${normalizedBase}freefire/free-fire-img-logo.jpg`,
      nameLogo: `${normalizedBase}freefire/free-fire-name-logo.jpg`,
      alt: 'Garena Free Fire',
    };
  }
  return {
    imgLogo: `${normalizedBase}lienquan/lien-quan-mobile-img-logo.png`,
    nameLogo: `${normalizedBase}lienquan/lien-quan-mobile-name-logo.jpg`,
    alt: 'Liên Quân Mobile',
  };
}
