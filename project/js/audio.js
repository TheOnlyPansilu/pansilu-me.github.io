// ===========================
// AUDIO.JS - Audio System
// ===========================

window.AudioSys = {
    sounds: {},
    bgm: null,
    muted: localStorage.getItem('fb_muted') === 'true',
    init() {
        if (window.Assets && Assets.audio) {
            if (Assets.audio.flap) this.sounds.flap = Assets.audio.flap;
            if (Assets.audio.hit) this.sounds.hit = Assets.audio.hit;
            if (Assets.audio.point) this.sounds.point = Assets.audio.point;
            if (Assets.audio.bgm) { 
                this.bgm = Assets.audio.bgm; 
                this.bgm.loop = true; 
                this.bgm.volume = 0.5; 
            }
        }
        if (!this.muted) this.playBG();
    },
    play(name) {
        if (this.muted) return;
        const s = this.sounds[name];
        if (!s) return;
        try { const c = s.cloneNode(); c.play().catch(() => { }); } catch (e) { try { s.play(); } catch (e2) { } }
    },
    playBG() { if (this.muted || !this.bgm) return; this.bgm.play().catch(() => { }); },
    stopBG() { if (this.bgm) this.bgm.pause(); },
    toggleMute() { this.muted = !this.muted; localStorage.setItem('fb_muted', this.muted); if (this.muted) this.stopBG(); else this.playBG(); }
};
