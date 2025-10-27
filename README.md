# Web Audio Pitch Dropper

<p align="center">
  <img src="screenshot.gif" alt="Demo">
</p>

A web application that simulates a vinyl record player with variable speed control. Drop the pitch and watch the record spin slower, just like a real turntable losing power.

[🎧Live Demo](https://web-audio-pitch-dropper.vercel.app/)

## Features

- **Audio File Upload**: Drag-and-drop or browse to load your own audio files
- **Variable Speed Control**: Adjust playback speed from -2x to 2x (including reverse)
- **Pitch Drop Effect**: Smooth 3-second deceleration with cubic ease-out curve
- **Visual Feedback**: Animated spinning record synchronized with playback speed
- **Real-time Processing**: Low-latency audio manipulation using Web Audio API AudioWorklet

## How It Works

The app uses a custom AudioWorklet processor that runs on the audio rendering thread. It performs sample-accurate variable-speed playback by:

- Tracking a virtual playback position that advances at the current speed rate
- Interpolating between audio samples for smooth pitch shifts
- Automating speed changes via AudioParam for glitch-free transitions
- Using cubic ease-out easing for the pitch drop effect (3-second deceleration)

```mermaid
sequenceDiagram
    participant User
    participant App
    participant AudioWorklet
    participant Processor

    User->>App: Upload audio file
    App->>AudioWorklet: Decode & create worklet node
    AudioWorklet->>Processor: Send audio buffer

    User->>App: Adjust speed slider
    App->>Processor: Update speed parameter
    Processor->>Processor: Interpolate samples at new speed

    User->>App: Click "Drop pitch"
    App->>Processor: Ramp speed 1.0→0.0 (3s, ease-out)
    Processor->>Processor: Process samples per automation curve
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- pnpm 10.14.0 or higher

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

### Build

```bash
pnpm build
```

### Preview Production Build

```bash
pnpm preview
```

## How It Works

The application uses a custom AudioWorklet processor (`PitchDropperProcessor`) that runs on the audio rendering thread, providing sample-accurate speed control and smooth interpolation. The pitch drop effect applies a cubic ease-out easing function over 3 seconds, creating a natural mechanical deceleration effect.

## License

MIT
