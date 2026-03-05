'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import {
  hexToHsl,
  hslToHex,
  getColorHarmonies,
  recommendBestHarmony,
  calculateHarmonyScore,
  type ColorHarmony,
  type ColorHarmonyType,
} from '@/lib/colorUtils';
import { Button } from './ui/button';
import { Sparkles, MousePointer2, Wand2, Check } from 'lucide-react';

export type SelectionMode = 'free' | 'recommend';

interface ColorWheelProps {
  primaryColor: string;
  secondaryColor: string;
  onPrimaryChange: (color: string) => void;
  onSecondaryChange: (color: string) => void;
  onColorsChange?: (colors: string[]) => void;
  className?: string;
}

export function ColorWheel({
  primaryColor,
  secondaryColor,
  onPrimaryChange,
  onSecondaryChange,
  onColorsChange,
  className,
}: ColorWheelProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [activeHarmony, setActiveHarmony] = useState<ColorHarmonyType>('complementary');
  const [harmonies, setHarmonies] = useState<ColorHarmony[]>([]);
  const [isDragging, setIsDragging] = useState<'primary' | 'secondary' | null>(null);
  const wheelRef = useRef<SVGSVGElement>(null);

  // 当主色变化时更新配色方案
  useEffect(() => {
    const newHarmonies = getColorHarmonies(primaryColor);
    setHarmonies(newHarmonies);
    
    if (mode === 'recommend') {
      const recommended = recommendBestHarmony(primaryColor);
      setActiveHarmony(recommended.type);
      // 自动应用推荐配色
      if (recommended.colors.length >= 2) {
        onSecondaryChange(recommended.colors[1]);
        if (onColorsChange) {
          onColorsChange(recommended.colors);
        }
      }
    }
  }, [primaryColor, mode, onSecondaryChange, onColorsChange]);

  // 获取色轮上的位置
  const getWheelPosition = useCallback((color: string) => {
    const hsl = hexToHsl(color);
    const angle = (hsl.h - 90) * (Math.PI / 180); // 从12点开始
    const radius = (100 - hsl.s) / 100 * 0.7 + 0.3; // 饱和度决定半径
    return {
      x: 50 + radius * 40 * Math.cos(angle),
      y: 50 + radius * 40 * Math.sin(angle),
    };
  }, []);

  // 从鼠标位置获取颜色
  const getColorFromPosition = useCallback((clientX: number, clientY: number) => {
    if (!wheelRef.current) return primaryColor;
    
    const rect = wheelRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    
    // 计算角度 (0-360)
    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    angle = (angle + 90 + 360) % 360; // 转换为从12点开始
    
    // 计算半径比例 (0-1)
    const maxRadius = rect.width / 2 - 10;
    const radius = Math.min(Math.sqrt(dx * dx + dy * dy), maxRadius) / maxRadius;
    
    // 饱和度随半径增加
    const saturation = Math.round(30 + radius * 70);
    const lightness = 50;
    
    return hslToHex(Math.round(angle), saturation, lightness);
  }, [primaryColor]);

  // 处理鼠标/触摸事件
  const handleStart = useCallback((type: 'primary' | 'secondary', e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDragging(type);
  }, []);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;
    
    const color = getColorFromPosition(clientX, clientY);
    if (isDragging === 'primary') {
      onPrimaryChange(color);
    } else {
      onSecondaryChange(color);
    }
  }, [isDragging, getColorFromPosition, onPrimaryChange, onSecondaryChange]);

  const handleEnd = useCallback(() => {
    setIsDragging(null);
  }, []);

  // 全局鼠标事件
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', onTouchMove);
      window.addEventListener('touchend', handleEnd);
    }

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, handleMove, handleEnd]);

  // 生成色轮渐变
  const generateWheelGradient = () => {
    const segments = 36;
    const gradients: React.ReactElement[] = [];
    
    for (let i = 0; i < segments; i++) {
      const startAngle = (i * 360) / segments;
      const endAngle = ((i + 1) * 360) / segments;
      const color = hslToHex(startAngle, 100, 50);
      
      gradients.push(
        <path
          key={i}
          d={describeArc(50, 50, 40, startAngle - 90, endAngle - 90)}
          fill={color}
          stroke="none"
        />
      );
    }
    return gradients;
  };

  // 计算圆弧路径
  const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    
    return [
      'M', x, y,
      'L', start.x, start.y,
      'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      'Z'
    ].join(' ');
  };

  const polarToCartesian = (cx: number, cy: number, r: number, angle: number) => {
    const angleInRadians = (angle * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(angleInRadians),
      y: cy + r * Math.sin(angleInRadians),
    };
  };

  const primaryPos = getWheelPosition(primaryColor);
  const secondaryPos = getWheelPosition(secondaryColor);
  const harmonyScore = calculateHarmonyScore(primaryColor, secondaryColor);

  // 应用配色方案
  const applyHarmony = (harmony: ColorHarmony) => {
    setActiveHarmony(harmony.type);
    if (harmony.colors.length >= 2) {
      onSecondaryChange(harmony.colors[1]);
      if (onColorsChange) {
        onColorsChange(harmony.colors);
      }
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* 模式切换 */}
      <div className="flex gap-2 p-1 bg-muted rounded-lg">
        <Button
          variant={mode === 'free' ? 'default' : 'ghost'}
          size="sm"
          className="flex-1 gap-2"
          onClick={() => setMode('free')}
        >
          <MousePointer2 className="w-4 h-4" />
          自由选择
        </Button>
        <Button
          variant={mode === 'recommend' ? 'default' : 'ghost'}
          size="sm"
          className="flex-1 gap-2"
          onClick={() => setMode('recommend')}
        >
          <Wand2 className="w-4 h-4" />
          推荐选择
        </Button>
      </div>

      {/* 色轮 */}
      <div className="relative aspect-square max-w-[280px] mx-auto">
        <svg
          ref={wheelRef}
          viewBox="0 0 100 100"
          className="w-full h-full cursor-crosshair"
          style={{ touchAction: 'none' }}
        >
          {/* 背景圆 */}
          <circle cx="50" cy="50" r="42" fill="#f8f8f8" stroke="#e5e5e5" strokeWidth="0.5" />
          
          {/* 色轮 */}
          <g>{generateWheelGradient()}</g>
          
          {/* 中心白圈 */}
          <circle cx="50" cy="50" r="12" fill="white" stroke="#e5e5e5" strokeWidth="0.5" />
          
          {/* 主色选择器 */}
          <g
            transform={`translate(${primaryPos.x}, ${primaryPos.y})`}
            className="cursor-grab active:cursor-grabbing"
            onMouseDown={(e) => handleStart('primary', e)}
            onTouchStart={(e) => handleStart('primary', e)}
          >
            <circle r="6" fill={primaryColor} stroke="white" strokeWidth="2" />
            <circle r="8" fill="none" stroke="#333" strokeWidth="1" strokeDasharray="2,1" />
          </g>
          
          {/* 副色选择器 */}
          <g
            transform={`translate(${secondaryPos.x}, ${secondaryPos.y})`}
            className={cn(
              'cursor-grab active:cursor-grabbing',
              mode === 'recommend' && 'pointer-events-none opacity-80'
            )}
            onMouseDown={(e) => mode === 'free' && handleStart('secondary', e)}
            onTouchStart={(e) => mode === 'free' && handleStart('secondary', e)}
          >
            <circle r="5" fill={secondaryColor} stroke="white" strokeWidth="2" />
            <circle r="7" fill="none" stroke="#666" strokeWidth="1" strokeDasharray="2,1" />
          </g>
          
          {/* 连接线 */}
          <line
            x1={primaryPos.x}
            y1={primaryPos.y}
            x2={secondaryPos.x}
            y2={secondaryPos.y}
            stroke="#999"
            strokeWidth="0.5"
            strokeDasharray="2,2"
            opacity="0.5"
          />
        </svg>

        {/* 和谐度评分 */}
        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 text-xs font-medium shadow-sm">
          <span className={cn(
            harmonyScore >= 80 ? 'text-green-600' :
            harmonyScore >= 60 ? 'text-yellow-600' : 'text-red-600'
          )}>
            和谐度: {harmonyScore}%
          </span>
        </div>
      </div>

      {/* 颜色显示 */}
      <div className="flex justify-center gap-4">
        <div className="flex items-center gap-2">
          <div 
            className="w-8 h-8 rounded-lg border-2 border-white shadow-md"
            style={{ backgroundColor: primaryColor }}
          />
          <span className="text-sm font-mono text-muted-foreground">{primaryColor.toUpperCase()}</span>
        </div>
        <div className="flex items-center gap-2">
          <div 
            className="w-8 h-8 rounded-lg border-2 border-white shadow-md"
            style={{ backgroundColor: secondaryColor }}
          />
          <span className="text-sm font-mono text-muted-foreground">{secondaryColor.toUpperCase()}</span>
        </div>
      </div>

      {/* 推荐模式下的配色方案 */}
      {mode === 'recommend' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Sparkles className="w-4 h-4" />
            <span>推荐配色方案</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {harmonies.map((harmony) => (
              <button
                key={harmony.type}
                onClick={() => applyHarmony(harmony)}
                className={cn(
                  'relative p-2 rounded-lg border-2 transition-all text-left',
                  activeHarmony === harmony.type
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                )}
              >
                <div className="flex gap-0.5 mb-1.5">
                  {harmony.colors.slice(0, 4).map((color, i) => (
                    <div
                      key={i}
                      className="h-6 flex-1 first:rounded-l last:rounded-r"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">{harmony.name}</span>
                  {activeHarmony === harmony.type && (
                    <Check className="w-3 h-3 text-primary" />
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">
                  {harmony.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
