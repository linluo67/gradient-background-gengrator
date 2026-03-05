'use client';

import React, { useState, useEffect } from 'react';
import { HexColorPicker } from 'react-colorful';
import chroma from 'chroma-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Palette, Sparkles, SlidersHorizontal } from 'lucide-react';

interface ColorWheelSelectorProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
}

export const ColorWheelSelector: React.FC<ColorWheelSelectorProps> = ({ colors, onColorsChange }) => {
  const [selectedColor, setSelectedColor] = useState(colors[0] || '#ff0000');
  const [mode, setMode] = useState<'free' | 'recommended'>('free');
  const [recommendedColors, setRecommendedColors] = useState<string[]>([]);

  // 生成推荐色彩
  const generateRecommendedColors = (baseColor: string) => {
    const base = chroma(baseColor);
    const hsl = base.hsl();
    const recommendations = [
      chroma({ h: (hsl[0] + 180) % 360, s: hsl[1], l: hsl[2] }).hex(), // 互补色
      chroma({ h: hsl[0], s: 0.8, l: 0.7 }).hex(), // 类似色
      chroma({ h: hsl[0], s: 0.6, l: 0.8 }).hex(), // 类似色
      chroma({ h: (hsl[0] + 30) % 360, s: hsl[1], l: hsl[2] }).hex(), // 邻近色
      chroma({ h: (hsl[0] - 30 + 360) % 360, s: hsl[1], l: hsl[2] }).hex(), // 邻近色
    ];
    return recommendations;
  };

  useEffect(() => {
    if (mode === 'recommended') {
      const recommendations = generateRecommendedColors(selectedColor);
      setRecommendedColors(recommendations);
    }
  }, [selectedColor, mode]);

  const handleColorChange = (color: string) => {
    setSelectedColor(color);
    if (mode === 'recommended') {
      const recommendations = generateRecommendedColors(color);
      setRecommendedColors(recommendations);
      onColorsChange([color, recommendations[0]]);
    } else {
      if (colors.length === 0) {
        onColorsChange([color]);
      } else if (colors.length === 1) {
        onColorsChange([colors[0], color]);
      } else {
        onColorsChange([colors[0], color]);
      }
    }
  };

  const handleRecommendedColorSelect = (color: string) => {
    onColorsChange([selectedColor, color]);
  };

  const handleModeChange = (newMode: 'free' | 'recommended') => {
    setMode(newMode);
    if (newMode === 'recommended') {
      const recommendations = generateRecommendedColors(selectedColor);
      setRecommendedColors(recommendations);
      onColorsChange([selectedColor, recommendations[0]]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="flex items-center gap-4">
        <Button
          variant={mode === 'free' ? 'default' : 'outline'}
          onClick={() => handleModeChange('free')}
          className="flex items-center gap-2"
        >
          <SlidersHorizontal className="w-4 h-4" />
          自由选择
        </Button>
        <Button
          variant={mode === 'recommended' ? 'default' : 'outline'}
          onClick={() => handleModeChange('recommended')}
          className="flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          推荐选择
        </Button>
      </div>

      {/* Color Picker */}
      <div className="flex flex-col sm:flex-row gap-6 items-center">
        <div className="flex flex-col items-center gap-4">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-border">
            <HexColorPicker color={selectedColor} onChange={handleColorChange} />
          </div>
          <Input
            type="text"
            value={selectedColor.toUpperCase()}
            onChange={(e) => handleColorChange(e.target.value)}
            className="font-mono text-sm tracking-wider uppercase w-32 text-center"
          />
          <div className="w-16 h-16 rounded-xl border-2 border-border" style={{ backgroundColor: selectedColor }} />
        </div>

        {/* Recommended Colors */}
        {mode === 'recommended' && (
          <div className="flex-1 space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground">推荐色彩组合</h3>
            <div className="grid grid-cols-5 gap-3">
              {recommendedColors.map((color, index) => (
                <button
                  key={index}
                  onClick={() => handleRecommendedColorSelect(color)}
                  className="relative overflow-hidden rounded-lg aspect-square border-2 border-border hover:border-primary transition-colors cursor-pointer group"
                >
                  <div className="absolute inset-0" style={{ backgroundColor: color }} />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Free Mode Second Color */}
        {mode === 'free' && colors.length > 0 && (
          <div className="flex flex-col items-center gap-4">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-border">
              <HexColorPicker 
                color={colors[1] || '#00ff00'} 
                onChange={(color) => onColorsChange([selectedColor, color])} 
              />
            </div>
            <Input
              type="text"
              value={(colors[1] || '#00ff00').toUpperCase()}
              onChange={(e) => onColorsChange([selectedColor, e.target.value])}
              className="font-mono text-sm tracking-wider uppercase w-32 text-center"
            />
            <div 
              className="w-16 h-16 rounded-xl border-2 border-border" 
              style={{ backgroundColor: colors[1] || '#00ff00' }} 
            />
          </div>
        )}
      </div>

      {/* Gradient Preview */}
      <div className="relative h-24 rounded-xl border border-border overflow-hidden">
        <div 
          className="absolute inset-0" 
          style={{ 
            background: `linear-gradient(135deg, ${colors[0] || '#ff0000'}, ${colors[1] || '#00ff00'})` 
          }} 
        />
      </div>
    </div>
  );
};
