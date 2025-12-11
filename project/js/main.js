// ===========================
// MAIN.JS - Game Initialization & Startup
// ===========================

window.addEventListener('load', () => {
    // Load all preloaded assets
    if (typeof preloadAll === 'function') {
        preloadAll(() => {
            // Map loaded images into friendly keys
            if (window.Assets) {
                console.log('Assets loaded:', Object.keys(Assets.images || {}), Object.keys(Assets.audio || {}));
                if (Assets.images) {
                    Assets.images.flappybird = Assets.images.flappybird || Assets.images.bird || Assets.images.bird1;
                    Assets.images.pipeTop = Assets.images.pipeTop || Assets.images.toppipe;
                    Assets.images.pipeBottom = Assets.images.pipeBottom || Assets.images.bottompipe;
                }
                Assets.loaded = true;
            }

            // Initialize game
            if (window.Game) Game.init();
        });
    } else {
        // Fallback if preloadAll not available
        if (window.Game) Game.init();
    }

    // Safety: hide loading screen after 2s if preload takes too long
    setTimeout(() => {
        const ls = document.getElementById('loadingScreen');
        if (ls) ls.classList.add('hidden');
    }, 2000);
});

// Expose for debugging
window.GameCore = { 
    Game: window.Game, 
    Assets: window.Assets, 
    AudioSys: window.AudioSys, 
    SaveSys: window.SaveSys, 
    Settings: window.Settings 
};