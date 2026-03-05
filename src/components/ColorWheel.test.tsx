import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ColorWheel from './ColorWheel';
import { hexToHsl, hslToHex, generateRecommendedColor, calculateColorScore } from '@/lib/colorUtils';

// 模拟Canvas API
const mockGetContext = jest.fn();
const mockArc = jest.fn();
const mockBeginPath = jest.fn();
const mockClosePath = jest.fn();
const mockFill = jest.fn();
const mockStroke = jest.fn();
const mockCreateLinearGradient = jest.fn(() => ({
  addColorStop: jest.fn()
}));
const mockMoveTo = jest.fn();
const mockLineTo = jest.fn();

Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: mockGetContext,
  writable: true
});

beforeEach(() => {
  mockGetContext.mockReturnValue({
    clearRect: jest.fn(),
    createLinearGradient: mockCreateLinearGradient,
    beginPath: mockBeginPath,
    arc: mockArc,
    closePath: mockClosePath,
    fill: mockFill,
    stroke: mockStroke,
    moveTo: mockMoveTo,
    lineTo: mockLineTo,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    createRadialGradient: jest.fn(() => ({
      addColorStop: jest.fn()
    }))
  });
});

afterEach(() => {
  jest.clearAllMocks();
});

describe('ColorWheel Component', () => {
  test('renders without errors', () => {
    const mockOnColorsChange = jest.fn();
    const mockOnModeChange = jest.fn();
    
    render(
      <ColorWheel 
        colors={['#FF0000', '#00FF00']} 
        onColorsChange={mockOnColorsChange}
        mode="free"
        onModeChange={mockOnModeChange}
      />
    );
    
    expect(screen.getByText('自由选择')).toBeInTheDocument();
    expect(screen.getByText('推荐选择')).toBeInTheDocument();
  });

  test('switches between free and recommended modes', () => {
    const mockOnColorsChange = jest.fn();
    const mockOnModeChange = jest.fn();
    
    render(
      <ColorWheel 
        colors={['#FF0000', '#00FF00']} 
        onColorsChange={mockOnColorsChange}
        mode="free"
        onModeChange={mockOnModeChange}
      />
    );
    
    // 切换到推荐模式
    fireEvent.click(screen.getByText('推荐选择'));
    expect(mockOnModeChange).toHaveBeenCalledWith('recommended');
    
    // 切换回自由模式
    fireEvent.click(screen.getByText('自由选择'));
    expect(mockOnModeChange).toHaveBeenCalledWith('free');
  });

  test('updates colors when input changes', () => {
    const mockOnColorsChange = jest.fn();
    const mockOnModeChange = jest.fn();
    
    render(
      <ColorWheel 
        colors={['#FF0000', '#00FF00']} 
        onColorsChange={mockOnColorsChange}
        mode="free"
        onModeChange={mockOnModeChange}
      />
    );
    
    // 找到颜色输入框并修改
    const colorInputs = screen.getAllByDisplayValue('#FF0000');
    fireEvent.change(colorInputs[0], { target: { value: '#0000FF' } });
    
    expect(mockOnColorsChange).toHaveBeenCalledWith(['#0000FF', '#00FF00']);
  });

  test('renders color previews', () => {
    const mockOnColorsChange = jest.fn();
    const mockOnModeChange = jest.fn();
    
    render(
      <ColorWheel 
        colors={['#FF0000', '#00FF00']} 
        onColorsChange={mockOnColorsChange}
        mode="free"
        onModeChange={mockOnModeChange}
      />
    );
    
    // 检查颜色预览元素
    const colorPreviews = screen.getAllByRole('generic');
    expect(colorPreviews.length).toBeGreaterThan(0);
  });

  test('shows recommended color message in recommended mode', () => {
    const mockOnColorsChange = jest.fn();
    const mockOnModeChange = jest.fn();
    
    render(
      <ColorWheel 
        colors={['#FF0000', '#00FF00']} 
        onColorsChange={mockOnColorsChange}
        mode="recommended"
        onModeChange={mockOnModeChange}
      />
    );
    
    expect(screen.getByText('系统根据您选择的颜色自动推荐最佳搭配')).toBeInTheDocument();
  });
});

// 测试颜色转换函数
describe('Color Conversion Functions', () => {
  test('hexToHsl converts hex to hsl correctly', () => {
    // 测试红色
    const redHsl = hexToHsl('#FF0000');
    expect(redHsl[0]).toBeCloseTo(0, 0);
    expect(redHsl[1]).toBeCloseTo(100, 0);
    expect(redHsl[2]).toBeCloseTo(50, 0);
    
    // 测试绿色
    const greenHsl = hexToHsl('#00FF00');
    expect(greenHsl[0]).toBeCloseTo(120, 0);
    expect(greenHsl[1]).toBeCloseTo(100, 0);
    expect(greenHsl[2]).toBeCloseTo(50, 0);
  });

  test('hslToHex converts hsl to hex correctly', () => {
    // 测试红色
    const redHex = hslToHex(0, 100, 50);
    expect(redHex).toBe('#ff0000');
    
    // 测试绿色
    const greenHex = hslToHex(120, 100, 50);
    expect(greenHex).toBe('#00ff00');
  });
});

// 测试色彩推荐算法
describe('Color Recommendation Algorithm', () => {
  test('generateRecommendedColor returns a valid color', () => {
    const baseColor = '#FF0000';
    const recommendedColor = generateRecommendedColor(baseColor);
    
    // 检查返回值是否为有效的十六进制颜色
    expect(recommendedColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
    // 检查返回的颜色是否与基础颜色不同
    expect(recommendedColor).not.toBe(baseColor);
  });

  test('calculateColorScore returns a score between 0 and 1', () => {
    const score1 = calculateColorScore('#FF0000', '#00FF00'); // 互补色
    expect(score1).toBeGreaterThanOrEqual(0);
    expect(score1).toBeLessThanOrEqual(1);
    
    const score2 = calculateColorScore('#FF0000', '#FF0000'); // 相同颜色
    expect(score2).toBeGreaterThanOrEqual(0);
    expect(score2).toBeLessThanOrEqual(1);
  });
});