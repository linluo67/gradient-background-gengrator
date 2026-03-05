import React, { useState, useRef, useEffect } from 'react';
import { hexToHsl, hslToHex, generateRecommendedColor, calculateColorScore } from '@/lib/colorUtils';

interface ColorWheelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  mode: 'free' | 'recommended';
  onModeChange: (mode: 'free' | 'recommended') => void;
}

const ColorWheel: React.FC<ColorWheelProps> = ({ 
  colors, 
  onColorsChange, 
  mode, 
  onModeChange 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState<number | null>(null);
  const [recommendedColor, setRecommendedColor] = useState<string>(colors[1]);

  // 生成色轮
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    // 清空画布
    ctx.clearRect(0, 0, width, height);

    // 绘制色轮
    for (let i = 0; i < 360; i++) {
      const angle = (i * Math.PI) / 180;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      
      const gradient = ctx.createLinearGradient(centerX, centerY, x, y);
      gradient.addColorStop(0, '#FFFFFF');
      gradient.addColorStop(1, `hsl(${i}, 100%, 50%)`);
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.arc(centerX, centerY, radius, angle, (i + 1) * Math.PI / 180);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    // 绘制中心白色区域
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.3, 0, 2 * Math.PI);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#E0E0E0';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 绘制选择点
    colors.forEach((color, index) => {
      const [h, s, l] = hexToHsl(color);
      const angle = (h * Math.PI) / 180;
      const r = radius * (s / 100);
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);

      ctx.beginPath();
      ctx.arc(x, y, 8, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
    });

  }, [colors]);

  // 当模式切换或主颜色变化时，生成推荐颜色
  useEffect(() => {
    if (mode === 'recommended') {
      const recommended = generateRecommendedColor(colors[0]);
      setRecommendedColor(recommended);
      onColorsChange([colors[0], recommended]);
    }
  }, [mode, colors[0], onColorsChange]);

  // 处理鼠标按下事件
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    // 检查是否点击了选择点
    for (let i = 0; i < colors.length; i++) {
      const [h, s, l] = hexToHsl(colors[i]);
      const angle = (h * Math.PI) / 180;
      const r = radius * (s / 100);
      const pointX = centerX + r * Math.cos(angle);
      const pointY = centerY + r * Math.sin(angle);

      const distance = Math.sqrt((x - pointX) ** 2 + (y - pointY) ** 2);
      if (distance <= 10) {
        setIsDragging(i);
        return;
      }
    }

    // 如果没有点击选择点，创建新的选择点（仅在自由模式下）
    if (mode === 'free' && colors.length < 2) {
      const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
      if (distance <= radius) {
        const angle = Math.atan2(y - centerY, x - centerX);
        const h = ((angle * 180) / Math.PI + 360) % 360;
        const s = Math.min(100, (distance / radius) * 100);
        const l = 50;
        const newColor = hslToHex(h, s, l);
        onColorsChange([...colors, newColor]);
      }
    }
  };

  // 处理鼠标移动事件
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging === null) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
    const clampedDistance = Math.min(distance, radius);

    const angle = Math.atan2(y - centerY, x - centerX);
    const h = ((angle * 180) / Math.PI + 360) % 360;
    const s = Math.min(100, (clampedDistance / radius) * 100);
    const l = 50;

    const newColor = hslToHex(h, s, l);
    const newColors = [...colors];
    newColors[isDragging] = newColor;
    onColorsChange(newColors);
  };

  // 处理鼠标释放事件
  const handleMouseUp = () => {
    setIsDragging(null);
  };

  // 处理鼠标离开事件
  const handleMouseLeave = () => {
    setIsDragging(null);
  };



  return (
    <div className="space-y-4">
      {/* 模式选择 */}
      <div className="flex justify-center gap-4">
        <button
          onClick={() => onModeChange('free')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${mode === 'free' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
        >
          自由选择
        </button>
        <button
          onClick={() => onModeChange('recommended')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${mode === 'recommended' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
        >
          推荐选择
        </button>
      </div>

      {/* 色轮 */}
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          className="cursor-crosshair border border-border rounded-lg"
        />
      </div>

      {/* 颜色预览 */}
      <div className="grid grid-cols-2 gap-4">
        {colors.map((color, index) => (
          <div key={index} className="space-y-2">
            <div 
              className="w-full h-12 rounded-lg border border-border" 
              style={{ backgroundColor: color }}
            />
            <input
              type="text"
              value={color.toUpperCase()}
              onChange={(e) => {
                const newColors = [...colors];
                newColors[index] = e.target.value;
                onColorsChange(newColors);
              }}
              className="w-full px-3 py-2 font-mono text-sm tracking-wider uppercase border border-border rounded-lg"
            />
          </div>
        ))}
      </div>

      {mode === 'recommended' && (
        <div className="text-center text-sm text-muted-foreground mt-2">
          系统根据您选择的颜色自动推荐最佳搭配
        </div>
      )}
    </div>
  );
};

export default ColorWheel;