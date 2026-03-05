/**
 * 色彩工具函数 - 包含色彩空间转换和色彩推荐算法
 * 基于色彩理论：互补色、类似色、三角色、分裂互补色等配色方案
 */

export interface HSL {
  h: number; // 色相: 0-360
  s: number; // 饱和度: 0-100
  l: number; // 亮度: 0-100
}

export interface RGB {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

export type ColorHarmonyType =
  | 'complementary'    // 互补色
  | 'analogous'        // 类似色
  | 'triadic'          // 三角色
  | 'splitComplementary' // 分裂互补色
  | 'tetradic'         // 四角色
  | 'monochromatic'    // 单色
  | 'square';          // 方形色

/**
 * HEX 转 RGB
 */
export function hexToRgb(hex: string): RGB {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

/**
 * RGB 转 HEX
 */
export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
}

/**
 * RGB 转 HSL
 */
export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * HSL 转 RGB
 */
export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;

    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

/**
 * HEX 转 HSL
 */
export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

/**
 * HSL 转 HEX
 */
export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

/**
 * 标准化色相值到 0-360 范围
 */
function normalizeHue(hue: number): number {
  return ((hue % 360) + 360) % 360;
}

/**
 * 根据主色生成互补色（色相环上相对的颜色）
 * 互补色产生高对比度，适合强调
 */
export function getComplementaryColor(hex: string): string {
  const hsl = hexToHsl(hex);
  return hslToHex({
    ...hsl,
    h: normalizeHue(hsl.h + 180)
  });
}

/**
 * 根据主色生成类似色（色相环上相邻的颜色）
 * 类似色产生和谐、统一的感觉
 */
export function getAnalogousColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ ...hsl, h: normalizeHue(hsl.h - 30) }),
    hex,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 30) })
  ];
}

/**
 * 根据主色生成三角色（色相环上等边三角形的三个点）
 * 三角色产生平衡而丰富的配色
 */
export function getTriadicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 120) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 240) })
  ];
}

/**
 * 根据主色生成分裂互补色（互补色两侧的颜色）
 * 分裂互补色提供高对比度但比互补色更柔和
 */
export function getSplitComplementaryColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 150) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 210) })
  ];
}

/**
 * 根据主色生成四角色（色相环上矩形的四个点）
 * 四角色提供丰富的色彩变化
 */
export function getTetradicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 60) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 180) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 240) })
  ];
}

/**
 * 根据主色生成单色配色（同一色相的不同饱和度和亮度）
 * 单色配色产生简洁、优雅的效果
 */
export function getMonochromaticColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ ...hsl, l: Math.max(20, hsl.l - 30) }),
    hslToHex({ ...hsl, l: Math.max(30, hsl.l - 15) }),
    hex,
    hslToHex({ ...hsl, l: Math.min(80, hsl.l + 15) })
  ];
}

/**
 * 根据主色生成方形配色（色相环上正方形的四个点）
 */
export function getSquareColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 90) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 180) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 270) })
  ];
}

/**
 * 色彩和谐度评分
 * 基于色彩理论的和谐度计算
 * 互补色(180°)和类似色(30°)获得更高分数
 */
export function calculateHarmonyScore(colors: string[]): number {
  if (colors.length < 2) return 0;

  const hsls = colors.map(hexToHsl);
  let score = 0;

  // 计算色相差异
  for (let i = 0; i < hsls.length; i++) {
    for (let j = i + 1; j < hsls.length; j++) {
      const hueDiff = Math.abs(hsls[i].h - hsls[j].h);
      const normalizedDiff = Math.min(hueDiff, 360 - hueDiff);

      // 理想的色相差异权重：互补色(180°)和三角色(120°)得分最高
      // 30°(类似色), 60°, 90°, 150°, 180°(互补色)
      const idealDiffs = [
        { angle: 30, weight: 0.9 },   // 类似色 - 高和谐
        { angle: 60, weight: 0.7 },   // 相邻色
        { angle: 90, weight: 0.6 },   // 方形色
        { angle: 120, weight: 0.95 }, // 三角色 - 高和谐
        { angle: 150, weight: 0.85 }, // 分裂互补
        { angle: 180, weight: 1.0 },  // 互补色 - 最高和谐
      ];

      // 找到最接近的理想角度
      let minDiff = Infinity;
      let bestWeight = 0;

      for (const { angle, weight } of idealDiffs) {
        const diff = Math.abs(normalizedDiff - angle);
        if (diff < minDiff) {
          minDiff = diff;
          bestWeight = weight;
        }
      }

      // 根据与理想角度的接近程度计算分数
      const normalizedScore = Math.max(0, 1 - minDiff / 60) * bestWeight;
      score += normalizedScore;
    }
  }

  // 归一化到0-100
  const pairCount = (colors.length * (colors.length - 1)) / 2;
  return Math.round((score / pairCount) * 100);
}

/**
 * 根据主色和配色类型生成推荐配色方案
 */
export function generateColorHarmony(
  primaryColor: string,
  type: ColorHarmonyType
): string[] {
  switch (type) {
    case 'complementary':
      return [primaryColor, getComplementaryColor(primaryColor)];
    case 'analogous': {
      // 确保第一个颜色是主色
      const colors = getAnalogousColors(primaryColor);
      // 如果主色不在中间位置，重新排序
      const primaryIndex = colors.findIndex(c => c.toUpperCase() === primaryColor.toUpperCase());
      if (primaryIndex !== -1 && primaryIndex !== 0) {
        // 将主色移到第一位
        const reordered = [colors[primaryIndex], ...colors.slice(0, primaryIndex), ...colors.slice(primaryIndex + 1)];
        return reordered;
      }
      return colors;
    }
    case 'triadic':
      return getTriadicColors(primaryColor);
    case 'splitComplementary':
      return getSplitComplementaryColors(primaryColor);
    case 'tetradic':
      return getTetradicColors(primaryColor);
    case 'monochromatic':
      return getMonochromaticColors(primaryColor);
    case 'square':
      return getSquareColors(primaryColor);
    default:
      return [primaryColor];
  }
}

/**
 * 获取所有配色方案类型及其描述
 */
export const colorHarmonyTypes: { type: ColorHarmonyType; name: string; description: string }[] = [
  { type: 'complementary', name: '互补色', description: '色相环上相对的颜色，产生强烈对比' },
  { type: 'analogous', name: '类似色', description: '色相环上相邻的颜色，和谐统一' },
  { type: 'triadic', name: '三角色', description: '色相环上等边三角形，平衡丰富' },
  { type: 'splitComplementary', name: '分裂互补色', description: '互补色两侧的颜色，对比柔和' },
  { type: 'tetradic', name: '四角色', description: '色相环上矩形排列，色彩丰富' },
  { type: 'monochromatic', name: '单色', description: '同一色相的不同深浅，简洁优雅' },
  { type: 'square', name: '方形色', description: '色相环上正方形排列，多样平衡' }
];

/**
 * 在色轮上根据角度计算颜色
 */
export function getColorFromWheelAngle(
  centerColor: string,
  angle: number,
  saturation?: number,
  lightness?: number
): string {
  const hsl = hexToHsl(centerColor);
  return hslToHex({
    h: normalizeHue(angle),
    s: saturation ?? hsl.s,
    l: lightness ?? hsl.l
  });
}

/**
 * 计算色轮上的角度对应的颜色
 * 使用100%饱和度获得纯正色相
 */
export function angleToColor(angle: number, saturation = 100, lightness = 50): string {
  return hslToHex({
    h: normalizeHue(angle),
    s: saturation,
    l: lightness
  });
}

/**
 * 计算颜色在色轮上的角度
 */
export function colorToAngle(hex: string): number {
  return hexToHsl(hex).h;
}

/**
 * 生成色轮上的渐变色数组
 */
export function generateWheelColors(count = 12): string[] {
  const colors: string[] = [];
  const step = 360 / count;
  for (let i = 0; i < count; i++) {
    colors.push(angleToColor(i * step));
  }
  return colors;
}

/**
 * 智能推荐最佳配色方案
 * 根据主色自动选择最适合的配色类型
 */
export function getSmartColorRecommendation(primaryColor: string): {
  type: ColorHarmonyType;
  colors: string[];
  score: number;
} {
  const hsl = hexToHsl(hex);
  const recommendations: { type: ColorHarmonyType; colors: string[]; score: number }[] = [
    { type: 'complementary', colors: generateColorHarmony(primaryColor, 'complementary'), score: 0 },
    { type: 'analogous', colors: generateColorHarmony(primaryColor, 'analogous'), score: 0 },
    { type: 'triadic', colors: generateColorHarmony(primaryColor, 'triadic'), score: 0 },
    { type: 'splitComplementary', colors: generateColorHarmony(primaryColor, 'splitComplementary'), score: 0 }
  ];

  // 根据主色的饱和度和亮度调整推荐
  recommendations.forEach(rec => {
    rec.score = calculateHarmonyScore(rec.colors);

    // 饱和度高的颜色适合互补色方案
    if (hsl.s > 60 && rec.type === 'complementary') {
      rec.score += 10;
    }

    // 低饱和度颜色适合类似色方案
    if (hsl.s < 40 && rec.type === 'analogous') {
      rec.score += 10;
    }

    // 中等亮度适合三角色方案
    if (hsl.l >= 40 && hsl.l <= 60 && rec.type === 'triadic') {
      rec.score += 5;
    }
  });

  // 按分数排序并返回最佳推荐
  recommendations.sort((a, b) => b.score - a.score);
  return recommendations[0];
}

// 修复变量名错误
export function getSmartRecommendation(primaryColor: string): {
  type: ColorHarmonyType;
  colors: string[];
  score: number;
} {
  const hsl = hexToHsl(primaryColor);
  const recommendations: { type: ColorHarmonyType; colors: string[]; score: number }[] = [
    { type: 'complementary', colors: generateColorHarmony(primaryColor, 'complementary'), score: 0 },
    { type: 'analogous', colors: generateColorHarmony(primaryColor, 'analogous'), score: 0 },
    { type: 'triadic', colors: generateColorHarmony(primaryColor, 'triadic'), score: 0 },
    { type: 'splitComplementary', colors: generateColorHarmony(primaryColor, 'splitComplementary'), score: 0 }
  ];

  // 根据主色的饱和度和亮度调整推荐
  recommendations.forEach(rec => {
    rec.score = calculateHarmonyScore(rec.colors);

    // 饱和度高的颜色适合互补色方案
    if (hsl.s > 60 && rec.type === 'complementary') {
      rec.score += 10;
    }

    // 低饱和度颜色适合类似色方案
    if (hsl.s < 40 && rec.type === 'analogous') {
      rec.score += 10;
    }

    // 中等亮度适合三角色方案
    if (hsl.l >= 40 && hsl.l <= 60 && rec.type === 'triadic') {
      rec.score += 5;
    }
  });

  // 按分数排序并返回最佳推荐
  recommendations.sort((a, b) => b.score - a.score);
  return recommendations[0];
}
