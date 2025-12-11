// ===========================
// INPUT.JS - Input Handling (Mobile-Friendly)
// ===========================

let canvas = null;

// Initialize canvas when DOM is ready
function initInput() {
    canvas = document.getElementById('gameCanvas');
    if (!canvas) {
        console.error('Canvas not found!');
        return;
    }

    // Prevent context menu on long press
    canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        return false;
    });

    // Setup all event listeners
    setupEventListeners();
}

// Get canvas-relative coordinates (handles scaling)
function getCanvasCoords(e) {
    if (!canvas) {
        canvas = document.getElementById('gameCanvas');
        if (!canvas) return { mx: 0, my: 0 };
    }

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    } else if (e.changedTouches && e.changedTouches.length > 0) {
        clientX = e.changedTouches[0].clientX;
        clientY = e.changedTouches[0].clientY;
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }

    const mx = (clientX - rect.left) * scaleX;
    const my = (clientY - rect.top) * scaleY;
    return { mx, my };
}

// Simple tap handler - works for both touch and mouse
function handleTap(e) {
    if (!window.Game || !canvas) return;

    e.preventDefault();
    e.stopPropagation();

    const { mx, my } = getCanvasCoords(e);
    if (mx === 0 && my === 0 && my === 0) return; // Invalid coordinates

    const buttonSize = 40;
    const buttonPadding = 10;

    // Settings button (gear) - Top Left
    if (mx >= buttonPadding && mx <= buttonPadding + buttonSize &&
        my >= buttonPadding && my <= buttonPadding + buttonSize) {
        Game.settingsOpen = !Game.settingsOpen;
        Game.paused = Game.settingsOpen;
        return;
    }

    // Mute button - Next to settings
    const muteX = buttonPadding * 2 + buttonSize;
    if (mx >= muteX && mx <= muteX + buttonSize &&
        my >= buttonPadding && my <= buttonPadding + buttonSize) {
        if (window.AudioSys) AudioSys.toggleMute();
        return;
    }

    // Fullscreen button - Top Right
    const fullscreenX = Game.width - buttonPadding - buttonSize;
    if (mx >= fullscreenX && mx <= fullscreenX + buttonSize &&
        my >= buttonPadding && my <= buttonPadding + buttonSize) {
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => { });
        } else {
            canvas.requestFullscreen().catch(() => { });
        }
        return;
    }

    // Settings panel interactions
    if (Game.settingsOpen) {
        const panelW = 340;
        const panelH = 380;
        const panelX = (Game.width - panelW) / 2;
        const panelY = (Game.height - panelH) / 2;

        // Resume button
        const resumeW = 140;
        const resumeH = 45;
        const resumeX = panelX + panelW / 2 - resumeW / 2;
        const resumeY = panelY + panelH - 50;

        if (mx >= resumeX && mx <= resumeX + resumeW &&
            my >= resumeY && my <= resumeY + resumeH) {
            Game.settingsOpen = false;
            Game.paused = false;
            return;
        }

        // Mute toggle button in settings panel
        const muteToggleX = panelX + panelW - 80;
        const muteToggleY = panelY + 55;
        const muteToggleW = 60;
        const muteToggleH = 22;

        if (mx >= muteToggleX && mx <= muteToggleX + muteToggleW &&
            my >= muteToggleY && my <= muteToggleY + muteToggleH) {
            if (window.AudioSys) AudioSys.toggleMute();
            return;
        }

        // Theme row (entire row clickable)
        const lineHeight = 40;
        let currentY = panelY + 70;
        if (my >= currentY - 20 && my <= currentY + 10 &&
            mx >= panelX + 20 && mx <= panelX + panelW - 20) {
            if (window.Settings) {
                Settings.cycleTheme();
            }
            return;
        }

        // Bird skin row
        currentY += lineHeight;
        if (my >= currentY - 20 && my <= currentY + 10 &&
            mx >= panelX + 20 && mx <= panelX + panelW - 20) {
            if (window.Settings) {
                Settings.cycleBirdSkin();
            }
            return;
        }

        // Pipe skin row
        currentY += lineHeight;
        if (my >= currentY - 20 && my <= currentY + 10 &&
            mx >= panelX + 20 && mx <= panelX + panelW - 20) {
            if (window.Settings) {
                Settings.cyclePipeSkin();
            }
            return;
        }

        // If we're in settings and didn't hit anything, don't flap
        return;
    }

    // Otherwise, flap (only if not game over)
    if (!Game.gameOver) {
        Game.flap();
    }
}

// Setup event listeners
function setupEventListeners() {
    if (!canvas) return;

    // Touch events (primary for mobile)
    canvas.addEventListener('touchend', (e) => {
        handleTap(e);
    }, { passive: false });

    // Pointer events (works for both touch and mouse)
    canvas.addEventListener('pointerup', (e) => {
        handleTap(e);
    }, { passive: false });

    // Mouse events (for desktop fallback)
    canvas.addEventListener('click', (e) => {
        handleTap(e);
    }, { passive: false });
}

// Prevent default touch behaviors only on canvas
canvas = document.getElementById('gameCanvas');
if (canvas) {
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });
} else {
    // Try again when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            canvas = document.getElementById('gameCanvas');
            if (canvas) {
                canvas.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                }, { passive: false });
                canvas.addEventListener('touchmove', (e) => {
                    e.preventDefault();
                }, { passive: false });
            }
        });
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInput);
} else {
    initInput();
}

// Also try to initialize after a short delay in case canvas isn't ready yet
setTimeout(() => {
    if (!canvas) {
        initInput();
    }
}, 100);

// Keyboard input
document.addEventListener('keydown', (e) => {
    if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) {
        if (window.Game) {
            // If game over, restart; otherwise flap
            if (Game.gameOver) {
                Game.reset();
            } else {
                Game.flap();
            }
        }
        e.preventDefault();
    }
    if (e.key.toLowerCase() === 'm') {
        if (window.AudioSys) AudioSys.toggleMute();
    }
    if (e.key === 'Escape') {
        if (window.Game) {
            Game.settingsOpen = false;
            Game.paused = false;
        }
    }
    if (e.key === 'ArrowLeft' && window.Settings) {
        Settings.options.theme = (Settings.options.theme - 1 + 3) % 3;
        Settings.save();
    }
    if (e.key === 'ArrowRight' && window.Settings) {
        Settings.cycleTheme();
    }
});

// Audio resume on first interaction (autoplay policy)
const resumeAudio = () => {
    if (window.AudioSys && !AudioSys.muted) AudioSys.playBG();
    document.removeEventListener('pointerdown', resumeAudio);
    document.removeEventListener('keydown', resumeAudio);
    document.removeEventListener('touchstart', resumeAudio);
};
document.addEventListener('pointerdown', resumeAudio);
document.addEventListener('keydown', resumeAudio);
document.addEventListener('touchstart', resumeAudio);

// Prevent double-tap zoom (only on canvas)
window.addEventListener('touchend', (e) => {
    if (e.target && e.target.id === 'gameCanvas') {
        const now = Date.now();
        if (window.lastTouchEnd && now - window.lastTouchEnd < 300) {
            e.preventDefault();
        }
        window.lastTouchEnd = now;
    }
}, { passive: false });
