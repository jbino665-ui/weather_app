# 3D Globe Installation Guide

## Required Dependency

The 3D Globe feature requires Three.js to be installed. Please run the following command in the `client` directory:

```bash
cd client
npm install three
```

## What's New

### 🌍 3D Global Data Sphere

A stunning interactive 3D Earth visualization that enhances the NASA space theme:

#### Features:
- **Subtle Rotation**: The globe rotates slowly (1 full rotation every ~60 seconds)
- **Low-Poly Aesthetic**: Wireframe overlay with cyan accents matching the design
- **Atmospheric Glow**: Blue-cyan glow effect around the Earth
- **Interactive Selection**: Click anywhere on the globe to select coordinates
- **Mouse Interaction**: Globe rotation pauses when hovering
- **Data Sweep Lines**: Animated cyan data lines sweep across the globe when a location is selected
- **Pulsing Marker**: Selected locations are marked with an orange pulsing indicator
- **View Toggle**: Switch between 2D map and 3D globe with a single click

#### How to Use:
1. Click the **🌍 3D Globe** button above the map
2. Click anywhere on the rotating Earth to select a location
3. Watch the data sweep lines animate across the globe
4. The globe will pause rotation when you hover over it
5. Switch back to **🗺️ 2D Map** anytime for traditional map view

#### Technical Details:
- Built with Three.js for WebGL rendering
- Optimized performance with requestAnimationFrame
- Raycasting for precise click detection
- Shader-based atmospheric glow effect
- Automatic lat/lon conversion from 3D coordinates

## Files Added:
- `client/src/components/Globe3D.jsx` - 3D Globe component
- `client/src/components/ParticleBackground.jsx` - Atmospheric particle system

## Files Modified:
- `client/src/components/MapSelector.jsx` - Added view toggle and globe integration
- `client/src/App.js` - Integrated particle background

## Performance Notes:
The 3D globe is optimized for performance with:
- Efficient geometry (32x32 sphere segments)
- Minimal draw calls
- Hardware-accelerated WebGL rendering
- Conditional rendering (only active when selected)

Enjoy your new space-themed interface! 🚀
