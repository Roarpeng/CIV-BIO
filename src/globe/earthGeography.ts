export interface LatLon {
  lat: number; // -90..90 (North positive)
  lon: number; // -180..180 (East positive)
}

export interface ContinentPolygon {
  id: string;
  name: string;
  /** Array of [lon, lat] vertices in degrees */
  points: Array<[number, number]>;
}

export interface ContinentalRegionDef {
  id:
    | 'east_asia'
    | 'mediterranean'
    | 'mesopotamia'
    | 'indus'
    | 'nile_africa'
    | 'mesoamerica'
    | 'andes'
    | 'north_pacific';
  name: string;
  shortName: string;
  geoTag: string;
  lat: number;
  lon: number;
  basePopWeight: number;
  /** Real-world major urban light hubs inside this region [lat, lon, weight] */
  cityHubs: Array<[number, number, number]>;
  cradleEpoch: 1 | 2 | 3;
}

/**
 * Simplified yet unmistakably recognizable Earth landmass polygons ([lon, lat] degrees)
 * used to rasterize high-resolution procedural biome, relief, and city-light maps.
 */
export const EARTH_LANDMASS_POLYGONS: ContinentPolygon[] = [
  {
    id: 'eurasia',
    name: '欧亚大陆',
    points: [
      [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [10, 58],
      [5, 61], [12, 66], [20, 70], [30, 71], [42, 67], [58, 70], [72, 73],
      [95, 76], [118, 73], [142, 72], [168, 68], [178, 65], [166, 60],
      [158, 52], [142, 54], [136, 44], [129, 41], [128, 35], [124, 38],
      [119, 39], [122, 31], [120, 23], [110, 20], [108, 12], [103, 2],
      [100, 12], [96, 17], [89, 22], [80, 14], [77, 8], [73, 19], [67, 25],
      [57, 25], [50, 29], [56, 23], [59, 22], [52, 16], [44, 13], [39, 22],
      [35, 30], [36, 36], [27, 37], [24, 40], [16, 40], [12, 44], [5, 43],
      [-5, 36],
    ],
  },
  {
    id: 'africa',
    name: '非洲大陆',
    points: [
      [-17, 15], [-16, 21], [-10, 31], [-5, 35], [3, 37], [11, 37], [15, 32],
      [25, 32], [33, 31], [38, 22], [43, 12], [51, 11], [45, 2], [40, -6],
      [40, -15], [35, -24], [28, -33], [19, -35], [15, -26], [12, -16],
      [12, -6], [9, 4], [2, 6], [-8, 5], [-15, 11],
    ],
  },
  {
    id: 'north_america',
    name: '北美洲',
    points: [
      [-166, 60], [-162, 70], [-140, 70], [-124, 70], [-106, 69], [-92, 63],
      [-80, 62], [-64, 59], [-55, 52], [-60, 46], [-70, 42], [-75, 36],
      [-81, 30], [-81, 25], [-84, 30], [-90, 29], [-97, 26], [-96, 19],
      [-87, 21], [-83, 15], [-80, 9], [-85, 10], [-92, 15], [-105, 20],
      [-110, 25], [-115, 31], [-122, 37], [-125, 48], [-134, 56], [-150, 60],
    ],
  },
  {
    id: 'south_america',
    name: '南美洲',
    points: [
      [-79, 9], [-72, 12], [-62, 10], [-51, 2], [-42, -3], [-35, -7],
      [-38, -14], [-41, -22], [-49, -28], [-54, -35], [-62, -39], [-66, -45],
      [-68, -54], [-74, -52], [-73, -40], [-71, -24], [-75, -15], [-81, -5],
      [-78, 2],
    ],
  },
  {
    id: 'australia',
    name: '大洋洲',
    points: [
      [114, -22], [122, -17], [131, -12], [137, -15], [142, -11], [146, -18],
      [153, -27], [150, -37], [141, -38], [134, -33], [124, -34], [115, -34],
      [113, -27],
    ],
  },
  {
    id: 'greenland',
    name: '格陵兰',
    points: [
      [-52, 60], [-42, 60], [-32, 68], [-20, 74], [-22, 82], [-42, 83],
      [-60, 80], [-68, 76], [-56, 70],
    ],
  },
  {
    id: 'antarctica',
    name: '南极洲',
    points: [
      [-180, -76], [-150, -75], [-120, -73], [-90, -72], [-62, -65], [-56, -69],
      [-30, -74], [0, -70], [35, -69], [72, -69], [110, -67], [145, -68],
      [172, -73], [180, -76], [180, -90], [-180, -90],
    ],
  },
  {
    id: 'uk',
    name: '不列颠群岛',
    points: [[-6, 50], [1, 51], [1, 55], [-2, 58], [-6, 58], [-6, 53]],
  },
  {
    id: 'japan',
    name: '日本列岛',
    points: [[130, 31], [136, 34], [141, 36], [145, 43], [141, 45], [139, 39], [133, 35]],
  },
  {
    id: 'madagascar',
    name: '马达加斯加',
    points: [[44, -25], [47, -25], [50, -15], [49, -12], [45, -16], [43, -21]],
  },
  {
    id: 'indonesia_sumatra',
    name: '苏门答腊-爪哇',
    points: [[95, 5], [100, 1], [106, -6], [114, -8], [114, -7], [105, -5], [98, 2]],
  },
  {
    id: 'indonesia_borneo',
    name: '加里曼丹',
    points: [[109, 1], [115, -3], [118, 1], [118, 6], [114, 5], [110, 2]],
  },
  {
    id: 'new_zealand',
    name: '新西兰',
    points: [[167, -46], [172, -43], [177, -37], [174, -36], [170, -42], [166, -45]],
  },
  {
    id: 'iceland',
    name: '冰岛',
    points: [[-24, 64], [-14, 64], [-14, 66], [-23, 66]],
  },
  {
    id: 'cuba',
    name: '加勒比群岛',
    points: [[-85, 22], [-75, 20], [-74, 21], [-83, 23]],
  },
];

export const CONTINENTAL_REGIONS: ContinentalRegionDef[] = [
  {
    id: 'east_asia',
    name: '东亚河谷圈',
    shortName: '东亚',
    geoTag: '黄河 · 长江 · 东亚海',
    lat: 34.5,
    lon: 114.5,
    basePopWeight: 0.25,
    cradleEpoch: 1,
    cityHubs: [
      [39.9, 116.4, 1.0], // 北京/华北
      [34.3, 108.9, 0.85], // 长安/中原
      [31.2, 121.5, 1.0], // 长三角
      [23.1, 113.3, 0.9], // 珠三角
      [35.7, 139.7, 0.95], // 东京湾
      [37.5, 127.0, 0.8], // 汉江
    ],
  },
  {
    id: 'mediterranean',
    name: '地中海-欧洲圈',
    shortName: '欧陆',
    geoTag: '地中海 · 莱茵 · 大西洋',
    lat: 44.5,
    lon: 12.5,
    basePopWeight: 0.14,
    cradleEpoch: 1,
    cityHubs: [
      [41.9, 12.5, 0.9], // 罗马
      [38.0, 23.7, 0.75], // 雅典
      [48.9, 2.3, 1.0], // 巴黎
      [51.5, -0.1, 1.0], // 伦敦
      [52.5, 13.4, 0.88], // 柏林
      [55.7, 37.6, 0.82], // 莫斯科
    ],
  },
  {
    id: 'mesopotamia',
    name: '两河-波斯枢纽',
    shortName: '西亚',
    geoTag: '新月沃土 · 丝路中枢',
    lat: 33.2,
    lon: 44.4,
    basePopWeight: 0.08,
    cradleEpoch: 1,
    cityHubs: [
      [33.3, 44.4, 0.9], // 巴格达/两河
      [41.0, 29.0, 0.95], // 伊斯坦布尔
      [35.7, 51.4, 0.82], // 波斯高原
      [25.2, 55.3, 0.78], // 波斯湾
      [39.6, 66.9, 0.65], // 撒马尔罕
    ],
  },
  {
    id: 'indus',
    name: '印度河-季风圈',
    shortName: '南亚',
    geoTag: '恒河 · 印度洋季风带',
    lat: 23.5,
    lon: 78.5,
    basePopWeight: 0.21,
    cradleEpoch: 1,
    cityHubs: [
      [28.6, 77.2, 1.0], // 恒河上源
      [19.1, 72.9, 0.95], // 孟买港
      [22.6, 88.4, 0.88], // 孟加拉湾
      [13.0, 80.2, 0.8], // 德干海岸
      [13.7, 100.5, 0.82], // 湄南河
      [1.3, 103.8, 0.85], // 马六甲
    ],
  },
  {
    id: 'nile_africa',
    name: '尼罗-非洲高原',
    shortName: '非洲',
    geoTag: '尼罗河 · 萨赫勒 · 东非裂谷',
    lat: 9.0,
    lon: 24.0,
    basePopWeight: 0.13,
    cradleEpoch: 1,
    cityHubs: [
      [30.0, 31.2, 0.95], // 开罗/尼罗三角洲
      [6.5, 3.4, 0.88], // 几内亚湾
      [-1.3, 36.8, 0.78], // 东非高原
      [-26.2, 28.0, 0.8], // 南部高原
      [33.6, -7.6, 0.72], // 马格里布
    ],
  },
  {
    id: 'mesoamerica',
    name: '中美雨林城邦',
    shortName: '中美',
    geoTag: '墨西哥谷地 · 加勒比',
    lat: 19.4,
    lon: -99.1,
    basePopWeight: 0.05,
    cradleEpoch: 1,
    cityHubs: [
      [19.4, -99.1, 0.95], // 特诺奇蒂特兰/墨西哥城
      [20.7, -88.6, 0.72], // 尤卡坦
      [23.1, -82.4, 0.65], // 加勒比
      [14.6, -90.5, 0.62], // 高地城邦
    ],
  },
  {
    id: 'andes',
    name: '安第斯-南美圈',
    shortName: '南美',
    geoTag: '安第斯梯田 · 亚马孙与大西洋岸',
    lat: -16.5,
    lon: -64.5,
    basePopWeight: 0.06,
    cradleEpoch: 2,
    cityHubs: [
      [-13.5, -71.9, 0.8], // 库斯科
      [-23.5, -46.6, 0.95], // 圣保罗
      [-34.6, -58.4, 0.85], // 拉普拉塔
      [4.7, -74.1, 0.72], // 北安第斯
    ],
  },
  {
    id: 'north_pacific',
    name: '北美-环太圈',
    shortName: '北美',
    geoTag: '北美大陆 · 大西洋与环太平洋',
    lat: 39.0,
    lon: -96.0,
    basePopWeight: 0.08,
    cradleEpoch: 2,
    cityHubs: [
      [40.7, -74.0, 1.0], // 纽约/大西洋岸
      [41.9, -87.6, 0.88], // 五大湖
      [37.8, -122.4, 0.95], // 旧金山湾
      [34.0, -118.2, 0.92], // 南加州
      [-33.9, 151.2, 0.78], // 悉尼/环太南端
    ],
  },
];

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

/**
 * Convert geographic latitude & longitude (degrees) into Three.js right-handed sphere coordinates
 * aligned with Three.js SphereGeometry equirectangular UV mapping.
 */
export function latLonToSpherePos(latDeg: number, lonDeg: number, radius: number): Vec3Tuple {
  const phi = ((90 - latDeg) * Math.PI) / 180;
  const theta = ((lonDeg + 180) * Math.PI) / 180;
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return { x, y, z };
}

/**
 * Sample an elevated great-circle 3D arc between two geographic coordinates on a sphere.
 */
export function sampleGreatCircleArc(
  from: LatLon,
  to: LatLon,
  radius: number,
  maxAltitude: number,
  segments = 24,
): Vec3Tuple[] {
  const a = latLonToSpherePos(from.lat, from.lon, 1);
  const b = latLonToSpherePos(to.lat, to.lon, 1);
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  const pts: Vec3Tuple[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let x: number;
    let y: number;
    let z: number;

    if (sinOmega < 1e-4) {
      x = a.x + (b.x - a.x) * t;
      y = a.y + (b.y - a.y) * t;
      z = a.z + (b.z - a.z) * t;
    } else {
      const wa = Math.sin((1 - t) * omega) / sinOmega;
      const wb = Math.sin(t * omega) / sinOmega;
      x = a.x * wa + b.x * wb;
      y = a.y * wa + b.y * wb;
      z = a.z * wa + b.z * wb;
    }

    const len = Math.hypot(x, y, z) || 1;
    const alt = Math.sin(Math.PI * t) * maxAltitude;
    const r = radius + alt;
    pts.push({ x: (x / len) * r, y: (y / len) * r, z: (z / len) * r });
  }
  return pts;
}
