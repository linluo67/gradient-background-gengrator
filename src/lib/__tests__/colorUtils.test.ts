/**
 * 色彩工具函数测试
 * 
 * 运行测试方法:
 * 1. 使用 Node.js 直接运行: node test-color-utils.js
 * 2. 或使用 ts-node: npx ts-node --transpile-only src/lib/__tests__/colorUtils.test.ts
 */

import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  getComplementaryColor,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getTetradicColors,
  getMonochromaticColors,
  getColorHarmonies,
  recommendBestHarmony,
  calculateHarmonyScore,
  getColorFromWheel,
  type ColorHarmony,
} from '../colorUtils';

// 简单的测试框架实现
interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

type TestValue = unknown;

const results: TestResult[] = [];
let currentSuite = '';

function describe(name: string, fn: () => void): void {
  currentSuite = name;
  console.log(`\n📦 ${name}`);
  fn();
}

function it(name: string, fn: () => void): void {
  const fullName = currentSuite ? `${currentSuite} - ${name}` : name;
  try {
    fn();
    results.push({ name: fullName, passed: true });
    console.log(`  ✅ ${name}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    results.push({ name: fullName, passed: false, error: errorMessage });
    console.log(`  ❌ ${name}`);
    console.log(`     Error: ${errorMessage}`);
  }
}

interface ExpectReturn {
  toBe: (expected: TestValue) => void;
  toEqual: (expected: TestValue) => void;
  toBeCloseTo: (expected: number, precision?: number) => void;
  toBeGreaterThan: (expected: number) => void;
  toBeGreaterThanOrEqual: (expected: number) => void;
  toBeLessThan: (expected: number) => void;
  toBeLessThanOrEqual: (expected: number) => void;
  toContain: (expected: TestValue) => void;
  toHaveLength: (expected: number) => void;
  toBeDefined: () => void;
}

function expect(actual: TestValue): ExpectReturn {
  return {
    toBe(expected: TestValue): void {
      if (actual !== expected) {
        throw new Error(`Expected ${String(expected)} but got ${String(actual)}`);
      }
    },
    toEqual(expected: TestValue): void {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error(`Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
      }
    },
    toBeCloseTo(expected: number, precision = 2): void {
      if (Math.abs(Number(actual) - expected) > Math.pow(10, -precision)) {
        throw new Error(`Expected ${String(actual)} to be close to ${expected}`);
      }
    },
    toBeGreaterThan(expected: number): void {
      if (!(Number(actual) > expected)) {
        throw new Error(`Expected ${String(actual)} to be greater than ${expected}`);
      }
    },
    toBeGreaterThanOrEqual(expected: number): void {
      if (!(Number(actual) >= expected)) {
        throw new Error(`Expected ${String(actual)} to be greater than or equal to ${expected}`);
      }
    },
    toBeLessThan(expected: number): void {
      if (!(Number(actual) < expected)) {
        throw new Error(`Expected ${String(actual)} to be less than ${expected}`);
      }
    },
    toBeLessThanOrEqual(expected: number): void {
      if (!(Number(actual) <= expected)) {
        throw new Error(`Expected ${String(actual)} to be less than or equal to ${expected}`);
      }
    },
    toContain(expected: TestValue): void {
      const arr = actual as TestValue[];
      if (!arr.includes(expected)) {
        throw new Error(`Expected ${JSON.stringify(actual)} to contain ${JSON.stringify(expected)}`);
      }
    },
    toHaveLength(expected: number): void {
      const arr = actual as { length: number };
      if (arr.length !== expected) {
        throw new Error(`Expected length ${expected} but got ${arr.length}`);
      }
    },
    toBeDefined(): void {
      if (actual === undefined) {
        throw new Error(`Expected value to be defined but got undefined`);
      }
    },
  };
}

// ==================== 测试用例 ====================

function runAllTests(): void {
  describe('颜色空间转换', () => {
    it('Hex 转 RGB', () => {
      expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
      expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
      expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
      expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
      expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    });

    it('RGB 转 Hex', () => {
      expect(rgbToHex(255, 0, 0)).toBe('#FF0000');
      expect(rgbToHex(0, 255, 0)).toBe('#00FF00');
      expect(rgbToHex(0, 0, 255)).toBe('#0000FF');
      expect(rgbToHex(255, 255, 255)).toBe('#FFFFFF');
      expect(rgbToHex(0, 0, 0)).toBe('#000000');
    });

    it('RGB 转 HSL', () => {
      const red = rgbToHsl(255, 0, 0);
      expect(red.h).toBe(0);
      expect(red.s).toBe(100);
      expect(red.l).toBe(50);

      const green = rgbToHsl(0, 255, 0);
      expect(green.h).toBe(120);
      expect(green.s).toBe(100);
      expect(green.l).toBe(50);

      const blue = rgbToHsl(0, 0, 255);
      expect(blue.h).toBe(240);
      expect(blue.s).toBe(100);
      expect(blue.l).toBe(50);
    });

    it('HSL 转 RGB', () => {
      expect(hslToRgb(0, 100, 50)).toEqual({ r: 255, g: 0, b: 0 });
      expect(hslToRgb(120, 100, 50)).toEqual({ r: 0, g: 255, b: 0 });
      expect(hslToRgb(240, 100, 50)).toEqual({ r: 0, g: 0, b: 255 });
    });

    it('Hex 转 HSL 再转回 Hex', () => {
      const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];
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
      
      const hsl1 = hexToHsl(triadic[0]);
      const hsl2 = hexToHsl(triadic[1]);
      const hsl3 = hexToHsl(triadic[2]);
      
      const diff1 = (hsl2.h - hsl1.h + 360) % 360;
      const diff2 = (hsl3.h - hsl2.h + 360) % 360;
      
      expect(diff1).toBeGreaterThan(110);
      expect(diff1).toBeLessThan(130);
      expect(diff2).toBeGreaterThan(110);
      expect(diff2).toBeLessThan(130);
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
      
      const types = ['complementary', 'analogous', 'triadic', 'splitComplementary', 'tetradic', 'monochromatic'];
      for (const type of types) {
        const harmony = harmonies.find((h: ColorHarmony) => h.type === type);
        expect(harmony).toBeDefined();
        if (harmony) {
          expect(harmony.name).toBeDefined();
          expect(harmony.description).toBeDefined();
          expect(harmony.colors.length).toBeGreaterThanOrEqual(2);
        }
      }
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

    it('完全不和谐的颜色应该有较低分数', () => {
      const score = calculateHarmonyScore('#FF0000', '#7F7F00');
      expect(score).toBeLessThan(90);
    });

    it('和谐度评分范围应该在0-100之间', () => {
      const score1 = calculateHarmonyScore('#FF0000', '#00FF00');
      const score2 = calculateHarmonyScore('#0000FF', '#FFFF00');
      const score3 = calculateHarmonyScore('#123456', '#ABCDEF');
      
      expect(score1).toBeGreaterThanOrEqual(0);
      expect(score1).toBeLessThanOrEqual(100);
      expect(score2).toBeGreaterThanOrEqual(0);
      expect(score2).toBeLessThanOrEqual(100);
      expect(score3).toBeGreaterThanOrEqual(0);
      expect(score3).toBeLessThanOrEqual(100);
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

    it('色轮中心颜色应该更亮', () => {
      const outerColor = getColorFromWheel(180, 1, 100);
      const innerColor = getColorFromWheel(180, 0.5, 100);
      
      const outerHsl = hexToHsl(outerColor);
      const innerHsl = hexToHsl(innerColor);
      
      expect(innerHsl.l).toBeGreaterThan(outerHsl.l);
    });
  });
}

// ==================== 运行测试 ====================

function printResults(): void {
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
  } else {
    console.log('\n✨ 所有测试通过!');
  }
}

// 导出供外部使用
export { runAllTests, results, printResults };

// 如果直接运行此文件，执行测试
// 注意：在 Node.js 环境中 typeof window === 'undefined' 为 true
if (typeof window === 'undefined') {
  console.log('🧪 开始运行色彩工具函数测试...\n');
  runAllTests();
  printResults();
  
  // 根据测试结果设置退出码
  const failed = results.filter(r => !r.passed).length;
  if (failed > 0 && typeof process !== 'undefined') {
    process.exit(1);
  }
}
