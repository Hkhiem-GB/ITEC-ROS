export type FreeFireMapId =
  | 'kalahari'
  | 'bermuda'
  | 'nexterra'
  | 'purgatory'
  | 'solara';

export interface FreeFireMap {
  id: FreeFireMapId;
  name: string; // Tên tiếng Việt
  internationalName: string; // Tên quốc tế
  description: string;
  thumbnail: string;
  themeColor: string;
  badgeBg: string;
}

const base = import.meta.env.BASE_URL || './';
const normalizedBase = base.endsWith('/') ? base : `${base}/`;

// 5 bản đồ chuẩn của Free Fire trong hệ thống ITECROS
export const FREE_FIRE_MAPS: Record<FreeFireMapId, FreeFireMap> = {
  kalahari: {
    id: 'kalahari',
    name: 'Sa Mạc',
    internationalName: 'Kalahari',
    description: 'Địa hình thung lũng đá cổ xưa, xác tàu ngầm ngầm cát và những trận chiến giao tranh tầm trung nảy lửa.',
    themeColor: '#F59E0B',
    badgeBg: 'rgba(245, 158, 11, 0.12)',
    thumbnail: `${normalizedBase}freefire/maps/dao-sa-mac.jpg`,
  },
  bermuda: {
    id: 'bermuda',
    name: 'Đảo Quân Sự',
    internationalName: 'Bermuda',
    description: 'Bản đồ huyền thoại với các địa danh nổi tiếng như Tháp Đồng Hồ, Xưởng Cơ Khí và Cổng Trời.',
    themeColor: '#10B981',
    badgeBg: 'rgba(16, 185, 129, 0.12)',
    thumbnail: `${normalizedBase}freefire/maps/dao-quan-su.jpg`,
  },
  nexterra: {
    id: 'nexterra',
    name: 'Thế Kỷ',
    internationalName: 'Nexterra',
    description: 'Thành phố tương lai công nghệ cao với các khu vực không trọng lực và cổng dịch chuyển tốc độ.',
    themeColor: '#6366F1',
    badgeBg: 'rgba(99, 102, 241, 0.12)',
    thumbnail: `${normalizedBase}freefire/maps/dao-the-ky.jpg`,
  },
  purgatory: {
    id: 'purgatory',
    name: 'Đảo Thiên Đường',
    internationalName: 'Purgatory',
    description: 'Hòn đảo nhiệt đới bị chia cắt bởi những con sông lớn, đòi hỏi chiến thuật chiếm cầu và kiểm soát đồi cao.',
    themeColor: '#06B6D4',
    badgeBg: 'rgba(6, 182, 212, 0.12)',
    thumbnail: `${normalizedBase}freefire/maps/dao-thien-duong.jpg`,
  },
  solara: {
    id: 'solara',
    name: 'Đảo Bình Minh',
    internationalName: 'Solara',
    description: 'Vùng đất duyên hải tràn ngập ánh dương rực rỡ với kiến trúc ven biển hiện đại và nhịp độ giao tranh dồn dập.',
    themeColor: '#EC4899',
    badgeBg: 'rgba(236, 72, 153, 0.12)',
    thumbnail: `${normalizedBase}freefire/maps/dao-binh-minh.jpg`,
  },
};

export const FREE_FIRE_MAP_LIST: FreeFireMap[] = Object.values(FREE_FIRE_MAPS);

/**
 * THỨ TỰ BẢN ĐỒ MẶC ĐỊNH CHO 5 GAME ĐẦU TIÊN (STRICT REQUIREMENT):
 * Áp dụng giống nhau cho cả Sinh tồn và Tử chiến.
 *
 * Game 1: Sa Mạc (Kalahari)
 * Game 2: Đảo Quân Sự (Bermuda)
 * Game 3: Thế Kỷ (Nexterra)
 * Game 4: Đảo Thiên Đường (Purgatory)
 * Game 5: Đảo Bình Minh (Solara)
 */
export const DEFAULT_MAP_ORDER_5_GAMES: FreeFireMapId[] = [
  'kalahari',  // Game 1
  'bermuda',   // Game 2
  'nexterra',  // Game 3
  'purgatory', // Game 4
  'solara',    // Game 5
];

export function getDefaultMapForGame(gameNumber: number): FreeFireMap | undefined {
  if (gameNumber >= 1 && gameNumber <= 5) {
    const mapId = DEFAULT_MAP_ORDER_5_GAMES[gameNumber - 1];
    return FREE_FIRE_MAPS[mapId];
  }
  return undefined;
}

export function getMapById(id?: string): FreeFireMap | undefined {
  if (!id) return undefined;
  return FREE_FIRE_MAPS[id as FreeFireMapId];
}
