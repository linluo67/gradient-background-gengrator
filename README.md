# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, interactive color wheel, and AI-powered color recommendations based on color theory.

## Features

- **Interactive Color Wheel**: Visual color selection with drag-and-drop interface on a circular color wheel
- **Dual Selection Modes**:
  - **Free Selection Mode**: Manually select any two colors on the color wheel
  - **Recommendation Mode**: AI-powered color recommendations based on color harmony theory
- **Color Harmony Algorithms**: 7 professional color harmony types:
  - **Complementary**: Colors opposite on the color wheel (180° apart) - High contrast
  - **Analogous**: Adjacent colors on the color wheel (±30°) - Harmonious and unified
  - **Triadic**: Equally spaced colors (120° apart) - Balanced and vibrant
  - **Split Complementary**: Colors adjacent to the complement - High contrast with less tension
  - **Tetradic**: Four colors in rectangular formation - Rich and diverse
  - **Monochromatic**: Same hue with different saturation/lightness - Clean and elegant
  - **Square**: Four colors equally spaced (90° apart) - Diverse and balanced
- **Smart Recommendation**: Automatically suggests the best color harmony based on your primary color
- **Harmony Score**: Real-time calculation of color harmony degree (0-100%)
- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Additional Colors**: Support for up to 8 colors with expandable advanced color panel
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Theory & Algorithms

This application implements professional color theory algorithms:

### Color Space Conversions
- **HEX ↔ RGB**: Accurate conversion between hexadecimal and RGB color spaces
- **RGB ↔ HSL**: Bidirectional conversion with floating-point precision
- **HEX ↔ HSL**: Direct conversion for color wheel calculations

### Color Harmony Mathematics
All harmony calculations are based on the HSL color wheel (Hue-Saturation-Lightness):

```
Complementary:     hue ± 180°
Analogous:         hue ± 30°
Triadic:           hue + 120°, hue + 240°
Split Complementary: hue + 150°, hue + 210°
Tetradic:          hue + 60°, hue + 180°, hue + 240°
Square:            hue + 90°, hue + 180°, hue + 270°
Monochromatic:     Same hue, varying lightness (±15%, ±30%)
```

### Harmony Score Calculation
The harmony score (0-100%) is calculated based on:
- Hue differences between all color pairs
- Comparison against ideal harmony angles
- Weighted scoring for professional color relationships

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

### Test the Color Algorithms

Visit the test page to verify all color algorithms:

```bash
# After starting the dev server, navigate to:
http://localhost:3000/test
```

This page includes:
- Automated unit tests for all color conversion functions
- Visual demonstrations of color harmony algorithms
- Smart recommendation examples with harmony scores

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── route.ts          # API endpoint for SVG generation
│   ├── test/
│   │   └── page.tsx          # Test page for color algorithms
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx              # Main application page
├── components/
│   ├── ColorWheel.tsx        # Interactive color wheel component
│   └── ui/                   # UI components (Button, Card, Input)
├── hooks/
│   └── useGradientGenerator.tsx
├── lib/
│   ├── colorUtils.ts         # Color theory algorithms & conversions
│   ├── constants.ts
│   └── utils.ts
└── lib/__tests__/
    └── colorUtils.test.ts    # Unit tests for color functions
```

## Color Utils API

The `colorUtils.ts` module provides comprehensive color manipulation functions:

```typescript
// Color space conversions
hexToRgb(hex: string): RGB
rgbToHex(rgb: RGB): string
rgbToHsl(rgb: RGB): HSL
hslToRgb(hsl: HSL): RGB
hexToHsl(hex: string): HSL
hslToHex(hsl: HSL): string

// Color harmony generation
getComplementaryColor(hex: string): string
getAnalogousColors(hex: string): string[]
getTriadicColors(hex: string): string[]
getSplitComplementaryColors(hex: string): string[]
getTetradicColors(hex: string): string[]
getMonochromaticColors(hex: string): string[]
getSquareColors(hex: string): string[]

// Advanced functions
generateColorHarmony(primaryColor: string, type: ColorHarmonyType): string[]
calculateHarmonyScore(colors: string[]): number
getSmartRecommendation(primaryColor: string): { type, colors, score }
angleToColor(angle: number): string
colorToAngle(hex: string): number
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Color Theory References

- [Color Wheel Theory](https://en.wikipedia.org/wiki/Color_wheel)
- [Color Harmony](https://en.wikipedia.org/wiki/Harmony_(color))
- [HSL Color Space](https://en.wikipedia.org/wiki/HSL_and_HSV)
