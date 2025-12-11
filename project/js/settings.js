// ===========================
// SETTINGS.JS - Settings Management
// ===========================

window.Settings = {
    options: {
        theme: parseInt(localStorage.getItem('fb_theme') || '0', 10),
        birdSkin: parseInt(localStorage.getItem('fb_bird') || '0', 10),
        pipeSkin: parseInt(localStorage.getItem('fb_pipe') || '0', 10),
        muted: localStorage.getItem('fb_muted') === 'true'
    },
    save() {
        localStorage.setItem('fb_theme', this.options.theme);
        localStorage.setItem('fb_bird', this.options.birdSkin);
        localStorage.setItem('fb_pipe', this.options.pipeSkin);
        localStorage.setItem('fb_muted', this.options.muted);
    },
    load() {
        this.options.theme = parseInt(localStorage.getItem('fb_theme') || '0', 10);
        this.options.birdSkin = parseInt(localStorage.getItem('fb_bird') || '0', 10);
        this.options.pipeSkin = parseInt(localStorage.getItem('fb_pipe') || '0', 10);
        this.options.muted = localStorage.getItem('fb_muted') === 'true';
    },
    cycleTheme() { this.options.theme = (this.options.theme + 1) % 3; this.save(); },
    cycleBirdSkin() { this.options.birdSkin = (this.options.birdSkin + 1) % 3; this.save(); },
    cyclePipeSkin() { this.options.pipeSkin = (this.options.pipeSkin + 1) % 3; this.save(); }
};
