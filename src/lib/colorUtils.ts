/**
 * 色彩工具函数库
 * 包含色彩空间转换、色彩理论计算等功能
 */

export interface HSL {
  h: number; // 色相 0-360
  s: number; // 饱和度 0-100
  l: number; // 亮度 0-100
}

export interface RGB {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

/**
 * 将 Hex 颜色转换为 RGB
 */
export function hexToRgb(hex: string): RGB {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return { r, g, b };
}

/**
 * 将 RGB 转换为 Hex
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 将 RGB 转换为 HSL
 */
export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;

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
    l: Math.round(l * 100),
  };
}

/**
 * 将 HSL 转换为 RGB
 */
export function hslToRgb(h: number, s: number, l: number): RGB {
  h /= 360;
  s /= 100;
  l /= 100;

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
    b: Math.round(b * 255),
  };
}

/**
 * 将 Hex 转换为 HSL
 */
export function hexToHsl(hex: string): HSL {
  const rgb = hexToRgb(hex);
  return rgbToHsl(rgb.r, rgb.g, rgb.b);
}

/**
 * 将 HSL 转换为 Hex
 */
export function hslToHex(h: number, s: number, l: number): string {
  const rgb = hslToRgb(h, s, l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

/**
 * 色彩和谐类型
 */
export type ColorHarmonyType = 
  | 'complementary'   // 互补色
  | 'analogous'       // 类似色
  | 'triadic'         // 三角色
  | 'splitComplementary' // 分裂互补色
  | 'tetradic'        // 四角色
  | 'monochromatic';  // 单色

export interface ColorHarmony {
  type: ColorHarmonyType;
  name: string;
  description: string;
  colors: string[];
}

/**
 * 计算互补色 (180度)
 */
export function getComplementaryColor(hex: string): string {
  const hsl = hexToHsl(hex);
  return hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l);
}

/**
 * 计算类似色 (相邻30度)
 */
export function getAnalogousColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex((hsl.h - 30 + 360) % 360, hsl.s, hsl.l),
    hex,
    hslToHex((hsl.h + 30) % 360, hsl.s, hsl.l),
  ];
}

/**
 * 计算三角色 (120度间隔)
 */
export function getTriadicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex((hsl.h + 120) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 240) % 360, hsl.s, hsl.l),
  ];
}

/**
 * 计算分裂互补色
 */
export function getSplitComplementaryColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex((hsl.h + 150) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 210) % 360, hsl.s, hsl.l),
  ];
}

/**
 * 计算四角色 (矩形)
 */
export function getTetradicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex((hsl.h + 90) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 270) % 360, hsl.s, hsl.l),
  ];
}

/**
 * 计算单色方案
 */
export function getMonochromaticColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex(hsl.h, hsl.s, Math.max(20, hsl.l - 30)),
    hslToHex(hsl.h, hsl.s, Math.max(30, hsl.l - 15)),
    hex,
    hslToHex(hsl.h, hsl.s, Math.min(80, hsl.l + 15)),
    hslToHex(hsl.h, hsl.s, Math.min(90, hsl.l + 30)),
  ];
}

/**
 * 获取所有色彩和谐方案
 */
export function getColorHarmonies(hex: string): ColorHarmony[] {
  return [
    {
      type: 'complementary',
      name: '互补色',
      description: '色轮上相对的两种颜色，对比强烈',
      colors: [hex, getComplementaryColor(hex)],
    },
    {
      type: 'analogous',
      name: '类似色',
      description: '色轮上相邻的颜色，和谐统一',
      colors: getAnalogousColors(hex),
    },
    {
      type: 'triadic',
      name: '三角色',
      description: '色轮上等距的三种颜色，平衡且丰富',
      colors: getTriadicColors(hex),
    },
    {
      type: 'splitComplementary',
      name: '分裂互补色',
      description: '一种颜色与其互补色两侧的颜色，对比但柔和',
      colors: getSplitComplementaryColors(hex),
    },
    {
      type: 'tetradic',
      name: '四角色',
      description: '色轮上矩形分布的四种颜色，丰富多彩',
      colors: getTetradicColors(hex),
    },
    {
      type: 'monochromatic',
      name: '单色',
      description: '同一色相的不同明度，简洁优雅',
      colors: getMonochromaticColors(hex),
    },
  ];
}

/**
 * 从色轮位置获取颜色
 * @param angle 角度 (0-360)
 * @param radius 半径比例 (0-1)
 * @param saturation 饱和度 (0-100)
 */
export function getColorFromWheel(angle: number, radius: number = 1, saturation: number = 100): string {
  const h = angle % 360;
  const s = saturation;
  const l = 50 + (1 - radius) * 30; // 中心更亮
  return hslToHex(h, s, l);
}

/**
 * 计算两种颜色的和谐度评分 (0-100)
 */
export function calculateHarmonyScore(color1: string, color2: string): number {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  
  // 计算色相距离
  let hueDiff = Math.abs(hsl1.h - hsl2.h);
  if (hueDiff > 180) hueDiff = 360 - hueDiff;
  
  // 基于色彩理论的评分
  const idealAngles = [0, 30, 60, 120, 150, 180]; // 单色、类似色、三角色、分裂互补、互补色
  let score = 0;
  
  for (const angle of idealAngles) {
    const diff = Math.abs(hueDiff - angle);
    const angleScore = Math.max(0, 100 - diff * 2);
    score = Math.max(score, angleScore);
  }
  
  // 饱和度相似度加成
  const satDiff = Math.abs(hsl1.s - hsl2.s);
  score += (100 - satDiff) * 0.2;
  
  // 亮度平衡加成
  const lumaDiff = Math.abs(hsl1.l - hsl2.l);
  if (lumaDiff > 20 && lumaDiff < 50) {
    score += 10;
  }
  
  return Math.min(100, Math.round(score));
}

/**
 * 推荐最佳配色方案
 */
export function recommendBestHarmony(hex: string): ColorHarmony {
  const harmonies = getColorHarmonies(hex);
  
  // 根据颜色特性选择最佳方案
  const hsl = hexToHsl(hex);
  
  // 高饱和度颜色适合互补色
  if (hsl.s > 70) {
    return harmonies.find(h => h.type === 'complementary') || harmonies[0];
  }
  
  // 低饱和度颜色适合类似色或单色
  if (hsl.s < 40) {
    return harmonies.find(h => h.type === 'analogous') || harmonies[0];
  }
  
  // 中等饱和度推荐分裂互补色
  return harmonies.find(h => h.type === 'splitComplementary') || harmonies[0];
}
