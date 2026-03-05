'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import {
  colorToAngle,
  angleToColor,
  ColorHarmonyType,
  colorHarmonyTypes,
  generateColorHarmony,
  getSmartRecommendation,
  calculateHarmonyScore
} from '@/lib/colorUtils';
import { Button } from '@/components/ui/button';
import { Sparkles, MousePointer2, Wand2, Check } from 'lucide-react';

type SelectionMode = 'free' | 'recommend';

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
  className
}: ColorWheelProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [selectedHarmony, setSelectedHarmony] = useState<ColorHarmonyType>('complementary');
  const [recommendedColors, setRecommendedColors] = useState<string[]>([]);
  const [harmonyScore, setHarmonyScore] = useState(0);
  const wheelRef = useRef<SVGSVGElement>(null);
  
  // 拖拽状态使用 ref 避免重渲染问题
  const isDraggingRef = useRef<'primary' | 'secondary' | null>(null);
  const [isDragging, setIsDragging] = useState<'primary' | 'secondary' | null>(null);

  // 同步 ref 和 state
  isDraggingRef.current = isDragging;

  // 当模式切换时，重置拖拽状态
  useEffect(() => {
    isDraggingRef.current = null;
    setIsDragging(null);
  }, [mode, selectedHarmony]);

  // 更新推荐颜色 - 只在模式或配色类型变化时更新
  useEffect(() => {
    if (mode === 'recommend') {
      const colors = generateColorHarmony(primaryColor, selectedHarmony);
      setRecommendedColors(colors);
      setHarmonyScore(calculateHarmonyScore(colors));

      // 如果是互补色模式，自动设置secondaryColor
      if (selectedHarmony === 'complementary' && colors.length >= 2) {
        onSecondaryChange(colors[1]);
      }

      if (onColorsChange) {
        onColorsChange(colors);
      }
    }
  }, [mode, selectedHarmony]); // 移除 primaryColor, onSecondaryChange, onColorsChange 避免循环

  // 智能推荐
  const handleSmartRecommend = useCallback(() => {
    const recommendation = getSmartRecommendation(primaryColor);
    setSelectedHarmony(recommendation.type);
    setRecommendedColors(recommendation.colors);
    setHarmonyScore(recommendation.score);

    if (recommendation.colors.length >= 2) {
      onSecondaryChange(recommendation.colors[1]);
    }

    if (onColorsChange) {
      onColorsChange(recommendation.colors);
    }
  }, [primaryColor, onSecondaryChange, onColorsChange]);

  // 计算色轮上的位置
  const getPositionFromAngle = useCallback((angle: number, radius: number) => {
    const radian = (angle - 90) * (Math.PI / 180);
    return {
      x: 150 + radius * Math.cos(radian),
      y: 150 + radius * Math.sin(radian)
    };
  }, []);

  // 从鼠标位置计算角度
  const getAngleFromPosition = useCallback((clientX: number, clientY: number): number => {
    if (!wheelRef.current) return 0;

    const rect = wheelRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;

    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    return ((angle % 360) + 360) % 360;
  }, []);

  // 处理拖拽开始
  const handleDragStart = useCallback((type: 'primary' | 'secondary', e: React.MouseEvent | React.TouchEvent) => {
    // 在推荐模式下，只有主色可以拖拽
    if (mode === 'recommend' && type === 'secondary') {
      return;
    }
    
    e.preventDefault();
    e.stopPropagation();
    isDraggingRef.current = type;
    setIsDragging(type);
  }, [mode]);

  // 处理拖拽移动
  const handleDragMove = useCallback((clientX: number, clientY: number) => {
    if (!isDraggingRef.current) return;

    const angle = getAngleFromPosition(clientX, clientY);
    const color = angleToColor(angle);

    if (isDraggingRef.current === 'primary') {
      onPrimaryChange(color);
    } else if (isDraggingRef.current === 'secondary') {
      onSecondaryChange(color);
    }
  }, [getAngleFromPosition, onPrimaryChange, onSecondaryChange]);

  // 处理拖拽结束
  const handleDragEnd = useCallback(() => {
    isDraggingRef.current = null;
    setIsDragging(null);
  }, []);

  // 全局事件监听 - 只在组件挂载时设置一次
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingRef.current) {
        e.preventDefault();
        handleDragMove(e.clientX, e.clientY);
      }
    };
    
    const handleTouchMove = (e: TouchEvent) => {
      if (isDraggingRef.current && e.touches.length > 0) {
        e.preventDefault();
        handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleEnd = () => {
      if (isDraggingRef.current) {
        handleDragEnd();
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchend', handleEnd);
    document.addEventListener('mouseleave', handleEnd);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchend', handleEnd);
      document.removeEventListener('mouseleave', handleEnd);
    };
  }, [handleDragMove, handleDragEnd]); // 依赖稳定

  const primaryAngle = colorToAngle(primaryColor);
  const secondaryAngle = colorToAngle(secondaryColor);
  const primaryPos = getPositionFromAngle(primaryAngle, 100);
  const secondaryPos = getPositionFromAngle(secondaryAngle, 100);

  // 判断次色是否可以拖拽
  const canDragSecondary = mode === 'free';

  return (
    <div className={cn('space-y-4', className)}>
      {/* 模式切换 */}
      <div className="flex gap-2 p-1 bg-muted rounded-lg">
        <Button
          variant={mode === 'free' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setMode('free')}
          className="flex-1 gap-2"
        >
          <MousePointer2 className="w-4 h-4" />
          自由选择
        </Button>
        <Button
          variant={mode === 'recommend' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setMode('recommend')}
          className="flex-1 gap-2"
        >
          <Wand2 className="w-4 h-4" />
          推荐选择
        </Button>
      </div>

      {/* 色轮 */}
      <div className="relative flex justify-center">
        <svg
          ref={wheelRef}
          width="300"
          height="300"
          viewBox="0 0 300 300"
          className="select-none"
          style={{ touchAction: 'none' }}
        >
          {/* 色轮背景 */}
          <defs>
            <radialGradient id="colorWheel">
              {Array.from({ length: 36 }, (_, i) => (
                <stop
                  key={i}
                  offset={`${(i / 36) * 100}%`}
                  stopColor={angleToColor(i * 10, 90, 50)}
                />
              ))}
            </radialGradient>
          </defs>

          {/* 色轮圆环 */}
          <circle
            cx="150"
            cy="150"
            r="120"
            fill="none"
            stroke="url(#colorWheel)"
            strokeWidth="40"
          />

          {/* 内圆背景 */}
          <circle
            cx="150"
            cy="150"
            r="90"
            fill="hsl(var(--card))"
            stroke="hsl(var(--border))"
            strokeWidth="2"
          />

          {/* 推荐模式下的指示线 */}
          {mode === 'recommend' && recommendedColors.length > 0 && (
            <g>
              {recommendedColors.map((color, index) => {
                const angle = colorToAngle(color);
                const pos = getPositionFromAngle(angle, 110);
                return (
                  <line
                    key={index}
                    x1="150"
                    y1="150"
                    x2={pos.x}
                    y2={pos.y}
                    stroke={color}
                    strokeWidth="2"
                    opacity="0.5"
                  />
                );
              })}
            </g>
          )}

          {/* 主色指示器 */}
          <g
            className={cn(
              'transition-opacity',
              isDragging === 'primary' ? 'cursor-grabbing' : 'cursor-grab'
            )}
            onMouseDown={(e) => handleDragStart('primary', e)}
            onTouchStart={(e) => handleDragStart('primary', e)}
          >
            <circle
              cx={primaryPos.x}
              cy={primaryPos.y}
              r="14"
              fill={primaryColor}
              stroke="white"
              strokeWidth="3"
              className="drop-shadow-md"
            />
            <circle
              cx={primaryPos.x}
              cy={primaryPos.y}
              r="18"
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="2"
              strokeDasharray="4 2"
            />
          </g>

          {/* 次色指示器 */}
          <g
            className={cn(
              'transition-opacity',
              !canDragSecondary && 'opacity-50',
              isDragging === 'secondary' ? 'cursor-grabbing' : canDragSecondary ? 'cursor-grab' : 'cursor-not-allowed'
            )}
            onMouseDown={(e) => canDragSecondary && handleDragStart('secondary', e)}
            onTouchStart={(e) => canDragSecondary && handleDragStart('secondary', e)}
          >
            <circle
              cx={secondaryPos.x}
              cy={secondaryPos.y}
              r="12"
              fill={secondaryColor}
              stroke="white"
              strokeWidth="3"
              className="drop-shadow-md"
            />
            <circle
              cx={secondaryPos.x}
              cy={secondaryPos.y}
              r="16"
              fill="none"
              stroke={canDragSecondary ? "hsl(var(--muted-foreground))" : "hsl(var(--border))"}
              strokeWidth="2"
            />
          </g>

          {/* 中心信息 */}
          <foreignObject x="100" y="100" width="100" height="100">
            <div className="w-full h-full flex flex-col items-center justify-center text-center">
              <div
                className="w-12 h-12 rounded-full border-2 border-white shadow-md mb-1"
                style={{
                  background: `linear-gradient(135deg, ${primaryColor} 50%, ${secondaryColor} 50%)`
                }}
              />
              {mode === 'recommend' && (
                <span className="text-xs font-medium text-muted-foreground">
                  和谐度 {harmonyScore}%
                </span>
              )}
            </div>
          </foreignObject>
        </svg>
      </div>

      {/* 推荐模式选项 */}
      {mode === 'recommend' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">配色方案</span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSmartRecommend}
              className="gap-1"
            >
              <Sparkles className="w-3 h-3" />
              智能推荐
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {colorHarmonyTypes.map((harmony) => (
              <button
                key={harmony.type}
                onClick={() => setSelectedHarmony(harmony.type)}
                className={cn(
                  'p-2 rounded-lg border text-left transition-all',
                  selectedHarmony === harmony.type
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground/50'
                )}
              >
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1">
                    {generateColorHarmony(primaryColor, harmony.type)
                      .slice(0, 3)
                      .map((color, i) => (
                        <div
                          key={i}
                          className="w-3 h-3 rounded-full border border-white"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                  </div>
                  <span className="text-xs font-medium">{harmony.name}</span>
                  {selectedHarmony === harmony.type && (
                    <Check className="w-3 h-3 text-primary ml-auto" />
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1 line-clamp-1">
                  {harmony.description}
                </p>
              </button>
            ))}
          </div>

          {/* 推荐颜色预览 */}
          {recommendedColors.length > 0 && (
            <div className="pt-2 border-t border-border">
              <span className="text-xs text-muted-foreground mb-2 block">推荐配色</span>
              <div className="flex gap-2">
                {recommendedColors.map((color, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      if (index === 0) onPrimaryChange(color);
                      else onSecondaryChange(color);
                    }}
                    className="group relative flex-1"
                  >
                    <div
                      className="h-10 rounded-lg border-2 border-transparent group-hover:border-primary transition-all"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-[10px] text-muted-foreground mt-1 block text-center">
                      {color}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 颜色值显示 */}
      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">主色</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => onPrimaryChange(e.target.value)}
              className="w-8 h-8 rounded cursor-pointer border-0 p-0"
            />
            <span className="text-sm font-mono">{primaryColor.toUpperCase()}</span>
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">次色</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={secondaryColor}
              onChange={(e) => onSecondaryChange(e.target.value)}
              disabled={mode === 'recommend'}
              className="w-8 h-8 rounded cursor-pointer border-0 p-0 disabled:opacity-50"
            />
            <span className="text-sm font-mono">{secondaryColor.toUpperCase()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
