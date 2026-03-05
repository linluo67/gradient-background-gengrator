/**
 * 色彩工具函数测试
 * 测试色彩空间转换和色彩推荐算法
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
  getSquareColors,
  generateColorHarmony,
  calculateHarmonyScore,
  getSmartRecommendation,
  angleToColor,
  colorToAngle,
  ColorHarmonyType
} from '../colorUtils';

describe('Color Space Conversion', () => {
  describe('hexToRgb', () => {
    it('should convert hex to rgb correctly', () => {
      expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
      expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
      expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
      expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
      expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    });
  });

  describe('rgbToHex', () => {
    it('should convert rgb to hex correctly', () => {
      expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#FF0000');
      expect(rgbToHex({ r: 0, g: 255, b: 0 })).toBe('#00FF00');
      expect(rgbToHex({ r: 0, g: 0, b: 255 })).toBe('#0000FF');
      expect(rgbToHex({ r: 255, g: 255, b: 255 })).toBe('#FFFFFF');
      expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe('#000000');
    });
  });

  describe('rgbToHsl and hslToRgb', () => {
    it('should convert between rgb and hsl correctly', () => {
      const testColors = [
        { r: 255, g: 0, b: 0 },
        { r: 0, g: 255, b: 0 },
        { r: 0, g: 0, b: 255 },
        { r: 255, g: 255, b: 0 },
        { r: 255, g: 0, b: 255 },
        { r: 0, g: 255, b: 255 },
        { r: 128, g: 128, b: 128 },
      ];

      testColors.forEach((rgb) => {
        const hsl = rgbToHsl(rgb);
        const convertedRgb = hslToRgb(hsl);
        // Allow small rounding errors
        expect(Math.abs(convertedRgb.r - rgb.r)).toBeLessThanOrEqual(1);
        expect(Math.abs(convertedRgb.g - rgb.g)).toBeLessThanOrEqual(1);
        expect(Math.abs(convertedRgb.b - rgb.b)).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('hexToHsl and hslToHex', () => {
    it('should convert between hex and hsl correctly', () => {
      const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];

      testColors.forEach((hex) => {
        const hsl = hexToHsl(hex);
        const convertedHex = hslToHex(hsl);
        expect(convertedHex).toBe(hex);
      });
    });
  });
});

describe('Color Harmony Functions', () => {
  const testColor = '#FF0000'; // Red

  describe('getComplementaryColor', () => {
    it('should return complementary color (180 degrees apart)', () => {
      const complementary = getComplementaryColor(testColor);
      const testHsl = hexToHsl(testColor);
      const compHsl = hexToHsl(complementary);

      // Hue difference should be approximately 180 degrees
      const hueDiff = Math.abs(testHsl.h - compHsl.h);
      expect(hueDiff).toBeGreaterThanOrEqual(170);
      expect(hueDiff).toBeLessThanOrEqual(190);
    });
  });

  describe('getAnalogousColors', () => {
    it('should return 3 analogous colors (30 degrees apart)', () => {
      const analogous = getAnalogousColors(testColor);
      expect(analogous).toHaveLength(3);
      expect(analogous[1]).toBe(testColor); // Middle color should be the input

      const hsls = analogous.map(hexToHsl);
      // Check that hues are approximately 30 degrees apart
      const diff1 = Math.abs(hsls[0].h - hsls[1].h);
      const diff2 = Math.abs(hsls[1].h - hsls[2].h);
      expect(diff1).toBeGreaterThanOrEqual(25);
      expect(diff1).toBeLessThanOrEqual(35);
      expect(diff2).toBeGreaterThanOrEqual(25);
      expect(diff2).toBeLessThanOrEqual(35);
    });
  });

  describe('getTriadicColors', () => {
    it('should return 3 triadic colors (120 degrees apart)', () => {
      const triadic = getTriadicColors(testColor);
      expect(triadic).toHaveLength(3);
      expect(triadic[0]).toBe(testColor);

      const hsls = triadic.map(hexToHsl);
      // Check that hues are approximately 120 degrees apart
      const diff1 = Math.min(
        Math.abs(hsls[0].h - hsls[1].h),
        360 - Math.abs(hsls[0].h - hsls[1].h)
      );
      const diff2 = Math.min(
        Math.abs(hsls[1].h - hsls[2].h),
        360 - Math.abs(hsls[1].h - hsls[2].h)
      );
      expect(diff1).toBeGreaterThanOrEqual(115);
      expect(diff1).toBeLessThanOrEqual(125);
      expect(diff2).toBeGreaterThanOrEqual(115);
      expect(diff2).toBeLessThanOrEqual(125);
    });
  });

  describe('getSplitComplementaryColors', () => {
    it('should return split complementary colors', () => {
      const splitComp = getSplitComplementaryColors(testColor);
      expect(splitComp).toHaveLength(3);
      expect(splitComp[0]).toBe(testColor);
    });
  });

  describe('getTetradicColors', () => {
    it('should return 4 tetradic colors', () => {
      const tetradic = getTetradicColors(testColor);
      expect(tetradic).toHaveLength(4);
      expect(tetradic[0]).toBe(testColor);
    });
  });

  describe('getMonochromaticColors', () => {
    it('should return monochromatic colors (same hue, different lightness)', () => {
      const mono = getMonochromaticColors(testColor);
      expect(mono).toHaveLength(4);

      const hsls = mono.map(hexToHsl);
      // All should have same hue
      hsls.forEach((hsl) => {
        expect(Math.abs(hsl.h - hsls[0].h)).toBeLessThanOrEqual(5);
      });

      // Lightness should vary
      const lightnesses = hsls.map((h) => h.l).sort((a, b) => a - b);
      expect(lightnesses[0]).toBeLessThan(lightnesses[lightnesses.length - 1]);
    });
  });

  describe('getSquareColors', () => {
    it('should return 4 square colors (90 degrees apart)', () => {
      const square = getSquareColors(testColor);
      expect(square).toHaveLength(4);
      expect(square[0]).toBe(testColor);
    });
  });
});

describe('generateColorHarmony', () => {
  const testColor = '#3B82F6'; // Blue

  const harmonyTypes: ColorHarmonyType[] = [
    'complementary',
    'analogous',
    'triadic',
    'splitComplementary',
    'tetradic',
    'monochromatic',
    'square',
  ];

  harmonyTypes.forEach((type) => {
    it(`should generate ${type} colors`, () => {
      const colors = generateColorHarmony(testColor, type);
      expect(colors.length).toBeGreaterThanOrEqual(1);
      expect(colors[0]).toBe(testColor);

      // All colors should be valid hex
      colors.forEach((color) => {
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });
  });
});

describe('calculateHarmonyScore', () => {
  it('should return 0 for single color', () => {
    expect(calculateHarmonyScore(['#FF0000'])).toBe(0);
  });

  it('should return higher score for harmonious colors', () => {
    const complementary = ['#FF0000', '#00FFFF'];
    const random = ['#FF0000', '#123456'];

    const compScore = calculateHarmonyScore(complementary);
    const randomScore = calculateHarmonyScore(random);

    expect(compScore).toBeGreaterThan(randomScore);
  });

  it('should return score between 0 and 100', () => {
    const colors = ['#FF0000', '#00FF00', '#0000FF'];
    const score = calculateHarmonyScore(colors);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});

describe('getSmartRecommendation', () => {
  it('should return a recommendation with type, colors, and score', () => {
    const recommendation = getSmartRecommendation('#FF0000');

    expect(recommendation).toHaveProperty('type');
    expect(recommendation).toHaveProperty('colors');
    expect(recommendation).toHaveProperty('score');

    expect(typeof recommendation.type).toBe('string');
    expect(Array.isArray(recommendation.colors)).toBe(true);
    expect(typeof recommendation.score).toBe('number');

    expect(recommendation.colors.length).toBeGreaterThanOrEqual(2);
    expect(recommendation.score).toBeGreaterThanOrEqual(0);
    expect(recommendation.score).toBeLessThanOrEqual(100);
  });
});

describe('Wheel Functions', () => {
  describe('angleToColor', () => {
    it('should convert angle to color', () => {
      expect(angleToColor(0)).toBe('#FF0000'); // Red at 0 degrees
      expect(angleToColor(120)).toBe('#00FF00'); // Green at 120 degrees
      expect(angleToColor(240)).toBe('#0000FF'); // Blue at 240 degrees
    });

    it('should handle custom saturation and lightness', () => {
      const color = angleToColor(0, 50, 50);
      const hsl = hexToHsl(color);
      expect(hsl.s).toBe(50);
      expect(hsl.l).toBe(50);
    });
  });

  describe('colorToAngle', () => {
    it('should convert color to angle', () => {
      expect(colorToAngle('#FF0000')).toBe(0);
      expect(colorToAngle('#00FF00')).toBe(120);
      expect(colorToAngle('#0000FF')).toBe(240);
    });
  });
});

// Test runner
export function runTests() {
  console.log('Running color utility tests...\n');

  const tests: { name: string; fn: () => void }[] = [];

  // Helper to collect tests
  const it = (name: string, fn: () => void) => {
    tests.push({ name, fn });
  };

  const expect = (value: unknown) => ({
    toEqual: (expected: unknown) => {
      if (JSON.stringify(value) !== JSON.stringify(expected)) {
        throw new Error(`Expected ${JSON.stringify(expected)} but got ${JSON.stringify(value)}`);
      }
    },
    toBe: (expected: unknown) => {
      if (value !== expected) {
        throw new Error(`Expected ${expected} but got ${value}`);
      }
    },
    toHaveLength: (expected: number) => {
      if ((value as unknown[]).length !== expected) {
        throw new Error(`Expected length ${expected} but got ${(value as unknown[]).length}`);
      }
    },
    toMatch: (pattern: RegExp) => {
      if (!pattern.test(String(value))) {
        throw new Error(`Expected ${value} to match ${pattern}`);
      }
    },
    toBeGreaterThan: (expected: number) => {
      if ((value as number) <= expected) {
        throw new Error(`Expected ${value} to be greater than ${expected}`);
      }
    },
    toBeGreaterThanOrEqual: (expected: number) => {
      if ((value as number) < expected) {
        throw new Error(`Expected ${value} to be greater than or equal to ${expected}`);
      }
    },
    toBeLessThan: (expected: number) => {
      if ((value as number) >= expected) {
        throw new Error(`Expected ${value} to be less than ${expected}`);
      }
    },
    toBeLessThanOrEqual: (expected: number) => {
      if ((value as number) > expected) {
        throw new Error(`Expected ${value} to be less than or equal to ${expected}`);
      }
    },
  });

  // Run all test suites
  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      test.fn();
      console.log(`✓ ${test.name}`);
      passed++;
    } catch (error) {
      console.error(`✗ ${test.name}`);
      console.error(`  ${error}`);
      failed++;
    }
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  return { passed, failed };
}
