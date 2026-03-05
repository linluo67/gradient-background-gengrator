'use client';

import { useState, useEffect } from 'react';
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
} from '@/lib/colorUtils';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, X, AlertCircle } from 'lucide-react';

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

export default function TestPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runTests = () => {
    setIsRunning(true);
    const testResults: TestResult[] = [];

    // Helper functions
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

    // Test: hexToRgb
    try {
      expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
      expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
      expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
      testResults.push({ name: 'hexToRgb', passed: true });
    } catch (error) {
      testResults.push({ name: 'hexToRgb', passed: false, error: String(error) });
    }

    // Test: rgbToHex
    try {
      expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#FF0000');
      expect(rgbToHex({ r: 0, g: 255, b: 0 })).toBe('#00FF00');
      expect(rgbToHex({ r: 0, g: 0, b: 255 })).toBe('#0000FF');
      testResults.push({ name: 'rgbToHex', passed: true });
    } catch (error) {
      testResults.push({ name: 'rgbToHex', passed: false, error: String(error) });
    }

    // Test: rgbToHsl and hslToRgb roundtrip
    try {
      const testColors = [
        { r: 255, g: 0, b: 0 },
        { r: 0, g: 255, b: 0 },
        { r: 0, g: 0, b: 255 },
        { r: 128, g: 128, b: 128 },
      ];

      testColors.forEach((rgb) => {
        const hsl = rgbToHsl(rgb);
        const convertedRgb = hslToRgb(hsl);
        if (Math.abs(convertedRgb.r - rgb.r) > 1 ||
            Math.abs(convertedRgb.g - rgb.g) > 1 ||
            Math.abs(convertedRgb.b - rgb.b) > 1) {
          throw new Error(`Roundtrip failed for RGB(${rgb.r},${rgb.g},${rgb.b})`);
        }
      });
      testResults.push({ name: 'rgbToHsl ↔ hslToRgb', passed: true });
    } catch (error) {
      testResults.push({ name: 'rgbToHsl ↔ hslToRgb', passed: false, error: String(error) });
    }

    // Test: hexToHsl and hslToHex roundtrip
    try {
      const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00'];
      testColors.forEach((hex) => {
        const hsl = hexToHsl(hex);
        const convertedHex = hslToHex(hsl);
        if (convertedHex !== hex) {
          throw new Error(`Roundtrip failed: ${hex} → ${convertedHex}`);
        }
      });
      testResults.push({ name: 'hexToHsl ↔ hslToHex', passed: true });
    } catch (error) {
      testResults.push({ name: 'hexToHsl ↔ hslToHex', passed: false, error: String(error) });
    }

    // Test: getComplementaryColor
    try {
      const complementary = getComplementaryColor('#FF0000');
      const testHsl = hexToHsl('#FF0000');
      const compHsl = hexToHsl(complementary);
      const hueDiff = Math.abs(testHsl.h - compHsl.h);
      if (hueDiff < 170 || hueDiff > 190) {
        throw new Error(`Complementary hue diff is ${hueDiff}, expected ~180`);
      }
      testResults.push({ name: 'getComplementaryColor', passed: true });
    } catch (error) {
      testResults.push({ name: 'getComplementaryColor', passed: false, error: String(error) });
    }

    // Test: getAnalogousColors
    try {
      const analogous = getAnalogousColors('#FF0000');
      expect(analogous).toHaveLength(3);
      if (analogous[1] !== '#FF0000') {
        throw new Error('Middle color should be the input color');
      }
      testResults.push({ name: 'getAnalogousColors', passed: true });
    } catch (error) {
      testResults.push({ name: 'getAnalogousColors', passed: false, error: String(error) });
    }

    // Test: getTriadicColors
    try {
      const triadic = getTriadicColors('#FF0000');
      expect(triadic).toHaveLength(3);
      if (triadic[0] !== '#FF0000') {
        throw new Error('First color should be the input color');
      }
      testResults.push({ name: 'getTriadicColors', passed: true });
    } catch (error) {
      testResults.push({ name: 'getTriadicColors', passed: false, error: String(error) });
    }

    // Test: getSplitComplementaryColors
    try {
      const splitComp = getSplitComplementaryColors('#FF0000');
      expect(splitComp).toHaveLength(3);
      testResults.push({ name: 'getSplitComplementaryColors', passed: true });
    } catch (error) {
      testResults.push({ name: 'getSplitComplementaryColors', passed: false, error: String(error) });
    }

    // Test: getTetradicColors
    try {
      const tetradic = getTetradicColors('#FF0000');
      expect(tetradic).toHaveLength(4);
      testResults.push({ name: 'getTetradicColors', passed: true });
    } catch (error) {
      testResults.push({ name: 'getTetradicColors', passed: false, error: String(error) });
    }

    // Test: getMonochromaticColors
    try {
      const mono = getMonochromaticColors('#FF0000');
      expect(mono).toHaveLength(4);
      const hsls = mono.map(hexToHsl);
      // All should have same hue
      hsls.forEach((hsl) => {
        if (Math.abs(hsl.h - hsls[0].h) > 5) {
          throw new Error('Monochromatic colors should have same hue');
        }
      });
      testResults.push({ name: 'getMonochromaticColors', passed: true });
    } catch (error) {
      testResults.push({ name: 'getMonochromaticColors', passed: false, error: String(error) });
    }

    // Test: getSquareColors
    try {
      const square = getSquareColors('#FF0000');
      expect(square).toHaveLength(4);
      testResults.push({ name: 'getSquareColors', passed: true });
    } catch (error) {
      testResults.push({ name: 'getSquareColors', passed: false, error: String(error) });
    }

    // Test: generateColorHarmony
    try {
      const harmonyTypes: ColorHarmonyType[] = ['complementary', 'analogous', 'triadic'];
      harmonyTypes.forEach((type) => {
        const testColor = '#3B82F6';
        const colors = generateColorHarmony(testColor, type);
        if (colors.length < 1) {
          throw new Error(`generateColorHarmony(${type}) returned empty array`);
        }
        // Check first color matches input (case insensitive)
        if (colors[0].toUpperCase() !== testColor.toUpperCase()) {
          throw new Error(`generateColorHarmony(${type}) first color should be ${testColor}, got ${colors[0]}`);
        }
      });
      testResults.push({ name: 'generateColorHarmony', passed: true });
    } catch (error) {
      testResults.push({ name: 'generateColorHarmony', passed: false, error: String(error) });
    }

    // Test: calculateHarmonyScore
    try {
      const score0 = calculateHarmonyScore(['#FF0000']);
      if (score0 !== 0) {
        throw new Error('Single color should have score 0');
      }
      const compScore = calculateHarmonyScore(['#FF0000', '#00FFFF']);
      const randomScore = calculateHarmonyScore(['#FF0000', '#123456']);
      if (compScore <= randomScore) {
        throw new Error('Complementary should score higher than random');
      }
      testResults.push({ name: 'calculateHarmonyScore', passed: true });
    } catch (error) {
      testResults.push({ name: 'calculateHarmonyScore', passed: false, error: String(error) });
    }

    // Test: getSmartRecommendation
    try {
      const recommendation = getSmartRecommendation('#FF0000');
      if (!recommendation.type || !recommendation.colors || recommendation.score === undefined) {
        throw new Error('Recommendation missing required properties');
      }
      if (recommendation.colors.length < 2) {
        throw new Error('Recommendation should have at least 2 colors');
      }
      testResults.push({ name: 'getSmartRecommendation', passed: true });
    } catch (error) {
      testResults.push({ name: 'getSmartRecommendation', passed: false, error: String(error) });
    }

    // Test: angleToColor
    try {
      // angleToColor now uses 100% saturation by default for pure hues
      const red = angleToColor(0);
      const green = angleToColor(120);
      const blue = angleToColor(240);

      // Verify they are valid hex colors
      if (!/^#[0-9A-Fa-f]{6}$/.test(red)) {
        throw new Error(`Invalid hex color: ${red}`);
      }
      if (!/^#[0-9A-Fa-f]{6}$/.test(green)) {
        throw new Error(`Invalid hex color: ${green}`);
      }
      if (!/^#[0-9A-Fa-f]{6}$/.test(blue)) {
        throw new Error(`Invalid hex color: ${blue}`);
      }

      // Verify hues are correct
      if (colorToAngle(red) !== 0) {
        throw new Error(`Red should have hue 0, got ${colorToAngle(red)}`);
      }
      if (colorToAngle(green) !== 120) {
        throw new Error(`Green should have hue 120, got ${colorToAngle(green)}`);
      }
      if (colorToAngle(blue) !== 240) {
        throw new Error(`Blue should have hue 240, got ${colorToAngle(blue)}`);
      }

      testResults.push({ name: 'angleToColor', passed: true });
    } catch (error) {
      testResults.push({ name: 'angleToColor', passed: false, error: String(error) });
    }

    // Test: colorToAngle
    try {
      expect(colorToAngle('#FF0000')).toBe(0);
      expect(colorToAngle('#00FF00')).toBe(120);
      expect(colorToAngle('#0000FF')).toBe(240);
      testResults.push({ name: 'colorToAngle', passed: true });
    } catch (error) {
      testResults.push({ name: 'colorToAngle', passed: false, error: String(error) });
    }

    setResults(testResults);
    setIsRunning(false);
  };

  useEffect(() => {
    runTests();
  }, []);

  const passedCount = results.filter(r => r.passed).length;
  const failedCount = results.filter(r => !r.passed).length;

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">Color Utils Test Results</h1>
          <p className="text-muted-foreground">
            Testing color space conversion and harmony algorithms
          </p>
        </div>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="text-2xl font-bold">
                <span className="text-green-500">{passedCount} Passed</span>
                <span className="text-muted-foreground mx-2">/</span>
                <span className="text-red-500">{failedCount} Failed</span>
              </div>
            </div>
            <Button onClick={runTests} disabled={isRunning}>
              {isRunning ? 'Running...' : 'Run Tests'}
            </Button>
          </div>

          <div className="space-y-2">
            {results.map((result, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border ${
                  result.passed
                    ? 'bg-green-500/10 border-green-500/20'
                    : 'bg-red-500/10 border-red-500/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  {result.passed ? (
                    <Check className="w-5 h-5 text-green-500" />
                  ) : (
                    <X className="w-5 h-5 text-red-500" />
                  )}
                  <span className="font-medium">{result.name}</span>
                </div>
                {result.error && (
                  <div className="mt-2 text-sm text-red-600 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>{result.error}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Algorithm Demo */}
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Algorithm Demo</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Complementary Color</h3>
              <div className="flex gap-2">
                <div className="w-16 h-16 rounded-lg border" style={{ backgroundColor: '#FF0000' }} />
                <div className="w-16 h-16 rounded-lg border" style={{ backgroundColor: getComplementaryColor('#FF0000') }} />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Analogous Colors</h3>
              <div className="flex gap-2">
                {getAnalogousColors('#3B82F6').map((color, i) => (
                  <div key={i} className="w-16 h-16 rounded-lg border" style={{ backgroundColor: color }} />
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Triadic Colors</h3>
              <div className="flex gap-2">
                {getTriadicColors('#3B82F6').map((color, i) => (
                  <div key={i} className="w-16 h-16 rounded-lg border" style={{ backgroundColor: color }} />
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Smart Recommendation</h3>
              {(() => {
                const rec = getSmartRecommendation('#FF6B6B');
                return (
                  <div className="space-y-2">
                    <div className="text-sm">Type: <span className="font-medium">{rec.type}</span></div>
                    <div className="text-sm">Score: <span className="font-medium">{rec.score}%</span></div>
                    <div className="flex gap-2">
                      {rec.colors.map((color, i) => (
                        <div key={i} className="w-16 h-16 rounded-lg border" style={{ backgroundColor: color }} />
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
