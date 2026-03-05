const chroma = require('chroma-js');

// 测试色彩推荐算法
const generateRecommendedColors = (baseColor) => {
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

// 测试用例
const testColorRecommendation = () => {
  console.log('=== 色彩推荐算法测试 ===');
  
  // 测试用例1: 红色
  const red = '#ff0000';
  const redRecommendations = generateRecommendedColors(red);
  console.log(`\n基础颜色: ${red}`);
  console.log('推荐颜色:', redRecommendations);
  
  // 测试用例2: 蓝色
  const blue = '#0000ff';
  const blueRecommendations = generateRecommendedColors(blue);
  console.log(`\n基础颜色: ${blue}`);
  console.log('推荐颜色:', blueRecommendations);
  
  // 测试用例3: 绿色
  const green = '#00ff00';
  const greenRecommendations = generateRecommendedColors(green);
  console.log(`\n基础颜色: ${green}`);
  console.log('推荐颜色:', greenRecommendations);
  
  console.log('\n=== 测试完成 ===');
};

// 运行测试
testColorRecommendation();
