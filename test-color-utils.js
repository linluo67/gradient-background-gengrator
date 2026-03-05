/**
 * 色彩工具函数测试运行器
 * 使用方法: node test-color-utils.js
 */

// 色彩工具函数实现
function hexToRgb(hex) {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return { r, g, b };
}

function rgbToHex(r, g, b) {
  const toHex = (n) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return ('#' + toHex(r) + toHex(g) + toHex(b)).toUpperCase();
}

function rgbToHsl(r, g, b) {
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

function hslToRgb(h, s, l) {
  h /= 360;
  s /= 100;
  l /= 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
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

function hexToHsl(hex) {
  const rgb = hexToRgb(hex);
  return rgbToHsl(rgb.r, rgb.g, rgb.b);
}

function hslToHex(h, s, l) {
  const rgb = hslToRgb(h, s, l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

function getComplementaryColor(hex) {
  const hsl = hexToHsl(hex);
  return hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l);
}

function getAnalogousColors(hex) {
  const hsl = hexToHsl(hex);
  return [
    hslToHex((hsl.h - 30 + 360) % 360, hsl.s, hsl.l),
    hex,
    hslToHex((hsl.h + 30) % 360, hsl.s, hsl.l),
  ];
}

function getTriadicColors(hex) {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex((hsl.h + 120) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 240) % 360, hsl.s, hsl.l),
  ];
}

function getSplitComplementaryColors(hex) {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex((hsl.h + 150) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 210) % 360, hsl.s, hsl.l),
  ];
}

function getTetradicColors(hex) {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex((hsl.h + 90) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 270) % 360, hsl.s, hsl.l),
  ];
}

function getMonochromaticColors(hex) {
  const hsl = hexToHsl(hex);
  return [
    hslToHex(hsl.h, hsl.s, Math.max(20, hsl.l - 30)),
    hslToHex(hsl.h, hsl.s, Math.max(30, hsl.l - 15)),
    hex,
    hslToHex(hsl.h, hsl.s, Math.min(80, hsl.l + 15)),
    hslToHex(hsl.h, hsl.s, Math.min(90, hsl.l + 30)),
  ];
}

function getColorHarmonies(hex) {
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

function calculateHarmonyScore(color1, color2) {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  
  let hueDiff = Math.abs(hsl1.h - hsl2.h);
  if (hueDiff > 180) hueDiff = 360 - hueDiff;
  
  const idealAngles = [0, 30, 60, 120, 150, 180];
  let score = 0;
  
  for (const angle of idealAngles) {
    const diff = Math.abs(hueDiff - angle);
    const angleScore = Math.max(0, 100 - diff * 2);
    score = Math.max(score, angleScore);
  }
  
  const satDiff = Math.abs(hsl1.s - hsl2.s);
  score += (100 - satDiff) * 0.2;
  
  const lumaDiff = Math.abs(hsl1.l - hsl2.l);
  if (lumaDiff > 20 && lumaDiff < 50) {
    score += 10;
  }
  
  return Math.min(100, Math.round(score));
}

function recommendBestHarmony(hex) {
  const harmonies = getColorHarmonies(hex);
  const hsl = hexToHsl(hex);
  
  if (hsl.s > 70) {
    return harmonies.find(h => h.type === 'complementary') || harmonies[0];
  }
  
  if (hsl.s < 40) {
    return harmonies.find(h => h.type === 'analogous') || harmonies[0];
  }
  
  return harmonies.find(h => h.type === 'splitComplementary') || harmonies[0];
}

function getColorFromWheel(angle, radius = 1, saturation = 100) {
  const h = angle % 360;
  const s = saturation;
  const l = 50 + (1 - radius) * 30;
  return hslToHex(Math.round(h), s, l);
}

// 简单的测试框架
const results = [];

function describe(name, fn) {
  console.log(`\n📦 ${name}`);
  fn();
}

function it(name, fn) {
  try {
    fn();
    results.push({ name, passed: true });
    console.log(`  ✅ ${name}`);
  } catch (error) {
    results.push({ name, passed: false, error: error.message });
    console.log(`  ❌ ${name}`);
    console.log(`     Error: ${error.message}`);
  }
}

function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) {
        throw new Error(`Expected ${expected} but got ${actual}`);
      }
    },
    toEqual(expected) {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error(`Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
      }
    },
    toBeGreaterThan(expected) {
      if (!(actual > expected)) {
        throw new Error(`Expected ${actual} to be greater than ${expected}`);
      }
    },
    toBeGreaterThanOrEqual(expected) {
      if (!(actual >= expected)) {
        throw new Error(`Expected ${actual} to be greater than or equal to ${expected}`);
      }
    },
    toBeLessThan(expected) {
      if (!(actual < expected)) {
        throw new Error(`Expected ${actual} to be less than ${expected}`);
      }
    },
    toBeLessThanOrEqual(expected) {
      if (!(actual <= expected)) {
        throw new Error(`Expected ${actual} to be less than or equal to ${expected}`);
      }
    },
    toHaveLength(expected) {
      if (actual.length !== expected) {
        throw new Error(`Expected length ${expected} but got ${actual.length}`);
      }
    },
  };
}

// ==================== 测试用例 ====================

describe('颜色空间转换', () => {
  it('Hex 转 RGB', () => {
    expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
    expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
    expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
  });

  it('RGB 转 Hex', () => {
    expect(rgbToHex(255, 0, 0)).toBe('#FF0000');
    expect(rgbToHex(0, 255, 0)).toBe('#00FF00');
    expect(rgbToHex(0, 0, 255)).toBe('#0000FF');
  });

  it('RGB 转 HSL', () => {
    const red = rgbToHsl(255, 0, 0);
    expect(red.h).toBe(0);
    expect(red.s).toBe(100);
    expect(red.l).toBe(50);
  });

  it('HSL 转 RGB', () => {
    expect(hslToRgb(0, 100, 50)).toEqual({ r: 255, g: 0, b: 0 });
    expect(hslToRgb(120, 100, 50)).toEqual({ r: 0, g: 255, b: 0 });
  });

  it('Hex 转 HSL 再转回 Hex', () => {
    const testColors = ['#FF0000', '#00FF00', '#0000FF'];
    for (const color of testColors) {
      const hsl = hexToHsl(color);
      const backToHex = hslToHex(hsl.h, hsl.s, hsl.l);
      expect(backToHex).toBe(color);
    }
  });
});

describe('色彩和谐计算', () => {
  it('互补色计算', () => {
    const complement = getComplementaryColor('#FF0000');
    const hsl = hexToHsl(complement);
    expect(hsl.h).toBeGreaterThan(170);
    expect(hsl.h).toBeLessThan(190);
  });

  it('类似色计算', () => {
    const analogous = getAnalogousColors('#FF0000');
    expect(analogous).toHaveLength(3);
    expect(analogous[1]).toBe('#FF0000');
  });

  it('三角色计算', () => {
    const triadic = getTriadicColors('#FF0000');
    expect(triadic).toHaveLength(3);
    expect(triadic[0]).toBe('#FF0000');
  });

  it('分裂互补色计算', () => {
    const split = getSplitComplementaryColors('#FF0000');
    expect(split).toHaveLength(3);
    expect(split[0]).toBe('#FF0000');
  });

  it('四角色计算', () => {
    const tetradic = getTetradicColors('#FF0000');
    expect(tetradic).toHaveLength(4);
    expect(tetradic[0]).toBe('#FF0000');
  });

  it('单色方案计算', () => {
    const mono = getMonochromaticColors('#FF0000');
    expect(mono.length).toBeGreaterThanOrEqual(3);
    
    const baseHsl = hexToHsl('#FF0000');
    for (const color of mono) {
      const hsl = hexToHsl(color);
      expect(hsl.h).toBe(baseHsl.h);
    }
  });

  it('获取所有配色方案', () => {
    const harmonies = getColorHarmonies('#FF0000');
    expect(harmonies).toHaveLength(6);
  });
});

describe('和谐度评分', () => {
  it('相同颜色应该有最高和谐度', () => {
    const score = calculateHarmonyScore('#FF0000', '#FF0000');
    expect(score).toBe(100);
  });

  it('互补色应该有较高和谐度', () => {
    const score = calculateHarmonyScore('#FF0000', '#00FFFF');
    expect(score).toBeGreaterThan(70);
  });

  it('和谐度评分范围应该在0-100之间', () => {
    const score = calculateHarmonyScore('#FF0000', '#00FF00');
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});

describe('推荐配色', () => {
  it('高饱和度颜色推荐互补色', () => {
    const harmony = recommendBestHarmony('#FF0000');
    expect(harmony.type).toBe('complementary');
  });

  it('低饱和度颜色推荐类似色', () => {
    const harmony = recommendBestHarmony('#808080');
    expect(harmony.type).toBe('analogous');
  });

  it('推荐结果包含颜色数组', () => {
    const harmony = recommendBestHarmony('#5135FF');
    expect(harmony.colors.length).toBeGreaterThanOrEqual(2);
  });
});

describe('色轮位置', () => {
  it('从色轮位置获取颜色', () => {
    const color = getColorFromWheel(0, 1, 100);
    const hsl = hexToHsl(color);
    expect(hsl.h).toBe(0);
    expect(hsl.s).toBe(100);
  });
});

// ==================== 运行测试 ====================

console.log('🧪 开始运行色彩工具函数测试...\n');

const passed = results.filter(r => r.passed).length;
const failed = results.filter(r => !r.passed).length;

console.log('\n' + '='.repeat(50));
console.log(`📊 测试结果: ${passed} 通过, ${failed} 失败, 共 ${results.length} 个测试`);
console.log('='.repeat(50));

if (failed > 0) {
  console.log('\n❌ 失败的测试:');
  results.filter(r => !r.passed).forEach(r => {
    console.log(`  - ${r.name}: ${r.error}`);
  });
  process.exit(1);
} else {
  console.log('\n✨ 所有测试通过!');
  process.exit(0);
}
