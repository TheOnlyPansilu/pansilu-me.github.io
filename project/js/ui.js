// ===========================
// UI.JS
// ===========================

window.UI = {
    settingsOpen: false,
    buttonPositions: {
        settings: { x: 10, y: 10, w: 30, h: 30 },
        mute: { x: 50, y: 10, w: 30, h: 30 },
        fullscreen: { x: 360, y: 10, w: 30, h: 30 },
        resume: { x: 180, y: 300, w: 40, h: 30 }
    }
};

UI.init = function () {
    // Initialize UI
    if (localStorage.getItem("fb_settings")) {
        // Settings already exist
    }
};

// ===========================
// HIT DETECTION - SETTINGS BUTTON
// ===========================
UI.hitSettings = function (mx, my) {
    const btn = UI.buttonPositions.settings;
    return mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h;
};

// ===========================
// HIT DETECTION - MUTE BUTTON
// ===========================
UI.hitMute = function (mx, my) {
    const btn = UI.buttonPositions.mute;
    return mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h;
};

// ===========================
// HIT DETECTION - FULLSCREEN BUTTON
// ===========================
UI.hitFullscreen = function (mx, my) {
    const btn = UI.buttonPositions.fullscreen;
    return mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h;
};

// ===========================
// HIT DETECTION - RESUME BUTTON
// ===========================
UI.hitResume = function (mx, my) {
    const btn = UI.buttonPositions.resume;
    return mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h;
};

// ===========================
// OPEN SETTINGS
// ===========================
UI.openSettings = function () {
    if (window.Game) {
        Game.paused = true;
        Game.settingsOpen = true;
        UI.settingsOpen = true;
    }
};

// ===========================
// CLOSE SETTINGS
// ===========================
UI.closeSettings = function () {
    if (window.Game) {
        Game.paused = false;
        Game.settingsOpen = false;
        UI.settingsOpen = false;
    }
};

// ===========================
// TOGGLE MUTE
// ===========================
UI.toggleMute = function () {
    if (window.AudioSys) {
        AudioSys.toggleMute();
        if (window.Settings) {
            Settings.options.muted = AudioSys.muted;
            Settings.save();
        }
    }
};

// ===========================
// TOGGLE FULLSCREEN
// ===========================
UI.toggleFullscreen = function () {
    if (!window.Game || !Game.canvas) return;
    const canvas = Game.canvas;
    if (document.fullscreenElement) {
        document.exitFullscreen();
    } else {
        canvas.requestFullscreen().catch(err => {
            console.warn("Fullscreen request failed:", err.message);
        });
    }
};
