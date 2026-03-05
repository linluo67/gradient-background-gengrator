# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, interactive color wheel, and AI-powered color recommendations.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Visual color selection with dual-color picker
- **Smart Color Modes**:
  - **Free Selection Mode**: Manually choose any two colors on the color wheel
  - **Recommendation Mode**: AI-powered color harmony suggestions based on color theory
- **Color Harmony Algorithms**: Complementary, Analogous, Triadic, Split-Complementary, Tetradic, and Monochromatic
- **Harmony Score**: Real-time calculation of color compatibility (0-100%)
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Theory & Algorithms

This project implements professional color theory algorithms:

### Color Harmony Types

1. **Complementary (互补色)**: Colors opposite on the color wheel (180° apart) - High contrast
2. **Analogous (类似色)**: Colors adjacent on the color wheel (±30°) - Harmonious and unified
3. **Triadic (三角色)**: Three colors equally spaced (120° apart) - Balanced and vibrant
4. **Split-Complementary (分裂互补色)**: One color plus two adjacent to its complement - Contrast with less tension
5. **Tetradic (四角色)**: Four colors in a rectangular pattern (90° apart) - Rich and diverse
6. **Monochromatic (单色)**: Same hue with different lightness values - Clean and elegant

### Harmony Score Calculation

The harmony score (0-100%) is calculated based on:
- **Hue difference**: Distance between colors on the color wheel
- **Saturation similarity**: Matching color intensity
- **Lightness balance**: Optimal brightness contrast (20-50% difference)

### Smart Recommendation

The recommendation algorithm automatically selects the best harmony type based on:
- **High saturation (>70%)**: Recommends complementary colors for maximum impact
- **Low saturation (<40%)**: Recommends analogous colors for subtle harmony
- **Medium saturation**: Recommends split-complementary for balanced contrast

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Build and Deploy

```bash
# Build for production
npm run build

# Preview locally on Cloudflare runtime
npm run preview

# Deploy to Cloudflare
npm run deploy
```

## Usage

### Using the Color Wheel

1. **Select Mode**: Choose between "Free Selection" or "Recommendation" mode
2. **Free Selection Mode**:
   - Drag the primary selector (outer circle) to choose your main color
   - Drag the secondary selector (inner circle) to choose the accent color
   - Watch the harmony score update in real-time
3. **Recommendation Mode**:
   - Select your primary color
   - The system automatically recommends the best color harmony
   - Choose from 6 different harmony types
   - Colors update automatically based on selection

### Color List Management

- View and edit all colors in your gradient
- Add up to 8 colors for complex gradients
- Remove colors with the trash icon
- Edit hex values directly or use the color picker

### Using Presets

Click on any preset card to instantly apply a professionally designed color combination.

### API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

#### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Testing

Run the color utility tests to verify the color theory algorithms:

```bash
node test-color-utils.js
```

This will test:
- Color space conversions (Hex ↔ RGB ↔ HSL)
- Color harmony calculations
- Harmony score computation
- Color recommendation algorithms

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── route.ts          # API endpoint for SVG generation
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main application page
├── components/
│   ├── ui/                   # UI components (Button, Input, Card)
│   └── ColorWheel.tsx        # Interactive color wheel component
├── hooks/
│   └── useGradientGenerator.tsx  # Gradient generation hook
├── lib/
│   ├── services/
│   │   └── gradientGenerator.ts  # SVG generation logic
│   ├── colorUtils.ts         # Color theory algorithms
│   ├── constants.ts          # Color presets
│   └── utils.ts              # Utility functions
└── __tests__/
    └── colorUtils.test.ts    # Test suite for color utilities
```

## Technologies

- **Framework**: Next.js 15 with App Router
- **Runtime**: Cloudflare Workers
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI + Custom components
- **Icons**: Lucide React
- **Language**: TypeScript

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## Learn More

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API
- [Color Theory Basics](https://en.wikipedia.org/wiki/Color_theory) - understand the science behind color harmonies
- [HSL Color Space](https://en.wikipedia.org/wiki/HSL_and_HSV) - learn about Hue, Saturation, Lightness

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
