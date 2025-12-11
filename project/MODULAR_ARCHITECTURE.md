# Flappy Bird - Modular Architecture

## Overview

The game has been restructured from a monolithic single-file implementation into a clean, modular architecture with 11 separate JavaScript modules. Each module handles a specific aspect of the game.

## Module Structure

### 1. **preload.js** - Asset Loading

- **Responsibility**: Loads all game images and audio files
- **Exposes**: `window.preloadAll(onDone)`, `window.Assets`
- **Assets Loaded**:
  - Images: bird sprites, pipes, backgrounds
  - Audio: flap, hit, point, background music
- **Features**: Error handling with fallback to procedural graphics

### 2. **audio.js** - Audio System

- **Responsibility**: Manages all sound effects and background music
- **Exposes**: `window.AudioSys`
- **Methods**:
  - `init()` - Initialize audio system with loaded assets
  - `play(name)` - Play sound effect (flap, hit, point)
  - `playBG()` - Play background music
  - `stopBG()` - Stop background music
  - `toggleMute()` - Toggle mute state (persists to localStorage)
- **Features**:
  - Audio cloning for overlapping sounds
  - Autoplay policy handling
  - Mute state persistence

### 3. **settings.js** - Settings Management

- **Responsibility**: Manages all game settings
- **Exposes**: `window.Settings`
- **Options**:
  - `theme` - Background theme (0-2)
  - `birdSkin` - Bird sprite variant (0-2)
  - `pipeSkin` - Pipe variant (0-2)
  - `muted` - Mute toggle
- **Methods**:
  - `save()` - Persist settings to localStorage
  - `load()` - Load settings from localStorage
  - `cycleTheme()` - Rotate through themes
  - `cycleBirdSkin()` - Rotate through bird skins
  - `cyclePipeSkin()` - Rotate through pipe skins
- **Features**: All settings persist across sessions

### 4. **save.js** - Save/Stats System

- **Responsibility**: Track and persist game statistics
- **Exposes**: `window.SaveSys`
- **Stats Tracked**:
  - `totalGames` - Number of games played
  - `totalPoints` - Total points across all games
  - `bestCombo` - Best combo achieved
- **Methods**:
  - `save()` - Save stats to localStorage
  - `load()` - Load stats from localStorage

### 5. **achievements.js** - Achievements System

- **Responsibility**: Track achievements
- **Exposes**: `window.Achievements`
- **Achievements**:
  - `play10` - Played 10 games
  - `score10` - Scored 10+ points
- **Methods**:
  - `checkAll()` - Verify achievement conditions

### 6. **particles.js** - Particle System

- **Responsibility**: Manage animated particles (score popups, etc.)
- **Exposes**: `window.Particles`
- **Methods**:
  - `add(p)` - Add particle to list
  - `update(dt)` - Update all particles
  - `draw(ctx)` - Render all particles
- **Particle Properties**:
  - Position (x, y)
  - Velocity (vx, vy)
  - Life (remaining lifespan)
  - Text, color, size

### 7. **graphics.js** - Procedural Graphics

- **Responsibility**: Fallback procedural graphics when images unavailable
- **Exposes**: Global functions for drawing
  - `drawBackgroundProcedural(ctx, W, H)` - Sky, clouds, grass
  - `drawBirdFallback(ctx, b)` - Yellow pixel bird
  - `drawPipeFallback(ctx, x, y, pipeWidth)` - Green pipes
- **Features**: Ensures game always has visuals even if assets fail to load

### 8. **renderer.js** - Sprite Rendering

- **Responsibility**: Draw sprites from loaded images with fallback
- **Exposes**: Global sprite drawing functions
  - `drawBirdSprite(ctx, b, W, H)` - Draw bird with image or fallback
  - `drawPipeSprite(ctx, x, y, top, pipeWidth)` - Draw pipe with image or fallback
  - `drawBGSprite(ctx, W, H)` - Draw background with image or fallback
- **Features**:
  - Image validity checking
  - Automatic fallback to procedural graphics
  - Error handling for missing/corrupted images

### 9. **ui.js** - UI Helper Functions

- **Responsibility**: UI button hit detection and helper functions
- **Exposes**: `window.UI`
- **Methods**:
  - `init()` - Initialize UI system
  - `hitSettings(mx, my)` - Check if settings button clicked
  - `hitMute(mx, my)` - Check if mute button clicked
  - `hitFullscreen(mx, my)` - Check if fullscreen button clicked
  - `hitResume(mx, my)` - Check if resume button clicked
  - `openSettings()` - Open settings panel
  - `closeSettings()` - Close settings panel
  - `toggleMute()` - Toggle mute state
  - `toggleFullscreen()` - Toggle fullscreen mode
- **Features**: Button position management and hit detection

### 10. **animation.js** - Animation System

- **Responsibility**: Screen effects and animations
- **Exposes**: `window.Animation`
- **Features**:
  - Screen shake effects
  - Particle animations
  - Score pop animations
  - Combo pop animations
  - Bird wing animation (optional)
- **Methods**:
  - `shake(intensity, duration)` - Trigger screen shake
  - `addScorePop(x, y)` - Add score popup particle
  - `addComboPop(combo)` - Add combo popup
  - `updateParticles(dt)` - Update all particles
  - `drawParticles(ctx)` - Draw all particles
  - `getShakeOffset()` - Get current shake offset

### 11. **physics.js** - Physics Calculations

- **Responsibility**: Physics calculations and collision detection
- **Exposes**: `window.Physics`
- **Methods**:
  - `update(dt)` - Update physics (bird movement, pipes, scoring, collision)
  - `hitPipe(p)` - Check collision between bird and pipe
- **Features**:
  - Bird physics (gravity, velocity)
  - Pipe movement
  - Collision detection (AABB)
  - Scoring logic
  - Combo timer management

### 12. **engine.js** - Game Logic & State

- **Responsibility**: Core game engine, physics, collision, scoring
- **Exposes**: `window.Game`
- **Game State**:
  - Bird position, velocity, rotation
  - Pipes array
  - Score, combo, high score
  - Game flags (started, paused, gameOver, settingsOpen)
- **Methods**:
  - `init()` - Initialize game engine
  - `reset()` - Reset game state for new game
  - `start()` - Start game from title screen
  - `flap()` - Handle bird jump
  - `update(dt)` - Update game physics and logic
  - `onHit()` - Handle collision
  - `draw()` - Render entire game
  - `drawUI()` - Draw UI buttons (settings, mute, fullscreen)
  - `drawSettingsPanel()` - Draw interactive settings menu
  - `loop(t)` - Main game loop with delta time
- **Features**:
  - Interactive settings panel with visual controls
  - UI button hit detection
  - Game over and start screens
  - Score and high score display
  - Combo tracking

### 13. **input.js** - Input Handling

- **Responsibility**: Handle all player input
- **Input Methods**:
  - Keyboard (Space, Arrow keys, M for mute, Escape)
  - Mouse/Pointer clicks
  - Touch events
- **Features**:
  - UI button hit detection
  - Settings panel button controls
  - Audio resume on first user interaction (autoplay policy)
  - Arrow key controls for settings navigation

### 14. **main.js** - Initialization & Startup

- **Responsibility**: Game initialization and startup sequence
- **Functionality**:
  - Wait for page load
  - Call preloadAll() to load assets
  - Map loaded assets to friendly names
  - Initialize Game engine
  - Hide loading screen
  - Expose GameCore for debugging
- **Debug Access**: `window.GameCore` contains Game, Assets, AudioSys, SaveSys, Settings

## Data Flow

```
HTML (index.html)
    ↓
Load Scripts in Order
    ↓
preload.js → loads images + audio
    ↓
audio.js → initializes audio system
    ↓
settings.js → loads saved settings
    ↓
save.js → loads saved stats
    ↓
achievements.js → initializes achievements
    ↓
particles.js → initializes particle system
    ↓
graphics.js → procedural graphics functions available
    ↓
renderer.js → sprite drawing functions available
    ↓
ui.js → UI helper functions available
    ↓
animation.js → animation system available
    ↓
physics.js → physics calculations available
    ↓
engine.js → Game object created (not initialized yet)
    ↓
input.js → input event listeners attached
    ↓
main.js → preloadAll() called
    ↓
Assets ready → Game.init()
    ↓
Game loop starts → render loop begins
```

## Settings Menu

The settings panel is interactive and accessible via:

- **Click** the gear icon (⚙) in top-left corner
- **Keyboard**: Press Escape to close

### Settings Available:

1. **Mute** - Click button or press M
   - Visual indicator: Red = ON, Green = OFF
2. **Theme** - Use arrow keys or buttons
   - Options: Day, Night, Alt
3. **Bird Skin** - Use arrow keys or buttons
   - Options: Type 1, Type 2, Type 3
4. **Pipes** - Use arrow keys or buttons
   - Options: Green, Wood, Stone
5. **Resume** - Click to return to game or press Escape

All settings persist to localStorage and load automatically on next session.

## Persistence

- **High Score**: `localStorage.fb_high`
- **Game Stats**: `localStorage.fb_save` (JSON)
- **Settings**:
  - Theme: `localStorage.fb_theme`
  - Bird Skin: `localStorage.fb_bird`
  - Pipe Skin: `localStorage.fb_pipe`
  - Muted: `localStorage.fb_muted`

## Fallback System

The game implements a robust fallback system:

1. **Images**: If PNG images fail to load, procedural graphics render instead
2. **Audio**: If audio files fail to load, game continues silently
3. **Loading**: If asset loading takes >2 seconds, game starts anyway with available assets

This ensures the game is always playable even with broken assets.

## Debugging

Access game internals via browser console:

```javascript
window.GameCore.Game; // Game object
window.GameCore.Assets; // Loaded images and audio
window.GameCore.AudioSys; // Audio system
window.GameCore.SaveSys; // Save system
window.GameCore.Settings; // Settings object
```

## Adding New Features

To add new features while maintaining modularity:

1. **New sound effect**: Add to `audioList` in preload.js, reference in audio.js
2. **New asset**: Add to imageList or audioList in preload.js
3. **New setting**: Add to Settings.options in settings.js with default value
4. **New game mechanic**: Modify Game.update() in engine.js
5. **New UI element**: Add to Game.drawUI() or Game.drawSettingsPanel() in engine.js
6. **New input**: Add event listener in input.js with Game methods

## Benefits of This Architecture

✅ **Modularity** - Each file has single responsibility
✅ **Maintainability** - Easy to locate and fix bugs
✅ **Testability** - Individual modules can be tested independently
✅ **Scalability** - Easy to add new features without affecting other modules
✅ **Reusability** - Modules can be used in other projects
✅ **Performance** - Files load in dependency order
✅ **Robustness** - Fallback systems ensure game works even with broken assets
