// 颜色转换函数：HEX 转 HSL
export function hexToHsl(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return [0, 0, 0];

  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return [h * 360, s * 100, l * 100];
}

// 颜色转换函数：HSL 转 HEX
export function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;

  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const color = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };

  return `#${f(0)}${f(8)}${f(4)}`;
}

// 生成推荐颜色
export function generateRecommendedColor(baseColor: string): string {
  const [h, s, l] = hexToHsl(baseColor);
  
  // 尝试几种不同的配色方案
  const schemes = [
    (h + 180) % 360, // 互补色
    (h + 120) % 360, // 三角色
    (h + 90) % 360,  // 类比色
    (h + 60) % 360   // 邻近色
  ];

  // 选择最佳方案
  let bestColor = hslToHex(schemes[0], s, l);
  let bestScore = 0;

  for (const schemeHue of schemes) {
    const color = hslToHex(schemeHue, s, l);
    const score = calculateColorScore(baseColor, color);
    if (score > bestScore) {
      bestScore = score;
      bestColor = color;
    }
  }

  return bestColor;
}

// 计算颜色搭配得分
export function calculateColorScore(color1: string, color2: string): number {
  const [h1, s1, l1] = hexToHsl(color1);
  const [h2, s2, l2] = hexToHsl(color2);

  // 计算色相差异
  const hueDiff = Math.abs(h1 - h2);
  const normalizedHueDiff = Math.min(hueDiff, 360 - hueDiff);

  // 计算饱和度和亮度差异
  const saturationDiff = Math.abs(s1 - s2);
  const lightnessDiff = Math.abs(l1 - l2);

  // 理想的色相差异是180度（互补色）
  const hueScore = 1 - Math.abs(normalizedHueDiff - 180) / 180;

  // 理想的饱和度和亮度差异不要太大
  const saturationScore = 1 - saturationDiff / 100;
  const lightnessScore = 1 - lightnessDiff / 100;

  // 综合得分
  return (hueScore * 0.5 + saturationScore * 0.25 + lightnessScore * 0.25);
}