// ===========================
// PRELOAD.JS - Asset Loading
// ===========================

window.Assets = { images: {}, audio: {}, loaded: false };

const imageList = {
    bird: 'assets/birds/flappybird.png',
    bird1: 'assets/birds/bird1.png',
    bird2: 'assets/birds/bird2.png',
    pipeTop: 'assets/pipes/toppipe.png',
    pipeBottom: 'assets/pipes/bottompipe.png',
    bgDay: 'assets/backgrounds/day.png',
    bgNight: 'assets/backgrounds/night.png',
    bg2: 'assets/backgrounds/bg2.png'
};

const audioList = {
    flap: 'assets/audio/flap.wav',
    hit: 'assets/audio/hit.wav',
    point: 'assets/audio/point.wav',
    bgm: 'assets/audio/bgm.ogg'
};

window.preloadAll = function (onDone) {
    const imgs = Object.entries(imageList);
    let toLoad = imgs.length + Object.keys(audioList).length;
    if (toLoad === 0) { Assets.loaded = true; onDone(); return; }

    // images
    for (const [k, src] of imgs) {
        const img = new Image();
        img.onload = () => { Assets.images[k] = img; if (--toLoad === 0) finish(); };
        img.onerror = () => { console.warn('Image failed:', src); if (--toLoad === 0) finish(); };
        img.src = src;
    }

    // audio (html audio for simplicity + compatibility)
    for (const [k, src] of Object.entries(audioList)) {
        const a = new Audio();
        a.src = src;
        a.preload = 'auto';
        a.oncanplaythrough = () => { Assets.audio[k] = a; if (--toLoad === 0) finish(); };
        a.onerror = () => { console.warn('Audio failed:', src); if (--toLoad === 0) finish(); };
    }

    function finish() { Assets.loaded = true; onDone(); }
};
