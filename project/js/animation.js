// ===========================
// ANIMATION.JS - Game Animations
// ===========================

window.Animation = {
    birdWingFrame: 0,
    birdWingFrameTime: 0,
    particleList: [],
    screenShake: 0
};

// ===========================
// BIRD WING ANIMATION
// ===========================
Animation.updateBirdWing = function (dt) {
    Animation.birdWingFrameTime += dt;

    // Change wing frame every 100ms
    if (Animation.birdWingFrameTime > 100) {
        Animation.birdWingFrame = (Animation.birdWingFrame + 1) % 3;
        Animation.birdWingFrameTime = 0;
    }
};

// ===========================
// GET ANIMATED BIRD CANVAS
// ===========================
Animation.getAnimatedBirdCanvas = function (baseCanvas) {
    const canvas = document.createElement("canvas");
    canvas.width = baseCanvas.width;
    canvas.height = baseCanvas.height;
    const ctx = canvas.getContext("2d");

    // Draw base bird
    ctx.drawImage(baseCanvas, 0, 0);

    // Add wing flap animation based on frame
    ctx.fillStyle = "rgba(255, 165, 0, " + (0.3 + Animation.birdWingFrame * 0.2) + ")";
    ctx.fillRect(canvas.width - 10, canvas.height / 2 - 3, 8, 6);

    return canvas;
};

// ===========================
// SCORE POP ANIMATION
// ===========================
Animation.addScorePop = function (x, y) {
    Animation.particleList.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 2,
        vy: -2,
        life: 1,
        maxLife: 60,
        text: "+1"
    });
};

// ===========================
// COMBO POP ANIMATION
// ===========================
Animation.addComboPop = function (combo) {
    if (!window.Game) return;
    Animation.particleList.push({
        x: Game.width / 2,
        y: Game.height / 2,
        vx: 0,
        vy: -1,
        life: 1,
        maxLife: 80,
        text: combo + "x COMBO!",
        size: 20,
        color: "#FFD700"
    });
};

// ===========================
// SCREEN SHAKE
// ===========================
Animation.shake = function (intensity = 5, duration = 10) {
    Animation.screenShake = { intensity: intensity, duration: duration };
};

// ===========================
// UPDATE PARTICLES
// ===========================
Animation.updateParticles = function (dt) {
    for (let i = Animation.particleList.length - 1; i >= 0; i--) {
        const p = Animation.particleList[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.life <= 0) {
            Animation.particleList.splice(i, 1);
        }
    }
};

// ===========================
// DRAW PARTICLES
// ===========================
Animation.drawParticles = function (ctx) {
    for (let p of Animation.particleList) {
        const alpha = p.life / p.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color || "#FFD700";
        ctx.font = (p.size || 16) + "px 'Press Start 2P'";
        ctx.textAlign = "center";
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
    }
};

// ===========================
// GET SCREEN SHAKE OFFSET
// ===========================
Animation.getShakeOffset = function () {
    if (!Animation.screenShake || Animation.screenShake.duration <= 0) {
        return { x: 0, y: 0 };
    }

    Animation.screenShake.duration--;
    const x = (Math.random() - 0.5) * Animation.screenShake.intensity;
    const y = (Math.random() - 0.5) * Animation.screenShake.intensity;

    return { x: x, y: y };
};

// ===========================
// PULSE EFFECT (for score)
// ===========================
Animation.createPulse = function (x, y, radius = 30) {
    Animation.particleList.push({
        x: x,
        y: y,
        radius: radius,
        life: 1,
        maxLife: 30,
        isPulse: true,
        color: "#FFD700"
    });
};
