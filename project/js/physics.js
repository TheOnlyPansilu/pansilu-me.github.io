// ===========================
// PHYSICS.JS
// ===========================

window.Physics = {};

Physics.update = function (dt) {

    let G = Game;

    // === BIRD PHYSICS ===
    G.bird.vy += G.gravity * dt;
    G.bird.y += G.bird.vy * dt;

    G.bird.rot += ((G.bird.vy < 0 ? -0.3 : 0.5) - G.bird.rot) * 0.08;

    // Bird falls out of screen
    if (G.bird.y > G.height) {
        return GameOverTrigger();
    }

    // === PIPE MOVEMENT ===
    for (let p of G.pipes) {
        p.x += G.pipeSpeed * dt * (G.fpsMode === 120 ? 1.5 : 1);
    }

    // === PIPE REMOVAL ===
    G.pipes = G.pipes.filter(p => p.x > -70);

    // === SCORING ===
    for (let p of G.pipes) {
        if (!p.passed && G.bird.x > p.x + 52) {
            p.passed = true;
            G.score++;
            G.combo++;
            G.comboTimer = G.maxComboTime;

            AudioSys.play("point");

            if (G.score > G.highscore) {
                G.highscore = G.score;
                localStorage.setItem("fb_highscore", G.highscore);
            }
        }
    }

    // === COMBO TIMER ===
    if (G.comboTimer > 0) {
        G.comboTimer -= dt * 0.016;
        if (G.comboTimer <= 0) {
            if (G.combo > G.stats.bestCombo)
                G.stats.bestCombo = G.combo;
            G.combo = 0;
        }
    }

    // === COLLISION DETECTION ===
    for (let p of G.pipes) {
        if (Physics.hitPipe(p)) {
            return GameOverTrigger();
        }
    }
};


// ===========================
// COLLISION DETECTION
// ===========================
Physics.hitPipe = function (p) {
    let B = Game.bird;
    let gap = Game.pipeGap;

    // Bird bounding box
    let bx1 = B.x, bx2 = B.x + B.w;
    let by1 = B.y, by2 = B.y + B.h;

    // Pipe top
    let px1 = p.x, px2 = p.x + 52;
    let py1 = p.y, py2 = p.y + 320;

    // Pipe bottom
    let pby1 = p.y + 320 + gap;

    if (bx2 < px1 || bx1 > px2) return false;

    // Hit top
    if (by1 < py2) return true;

    // Hit bottom
    if (by2 > pby1) return true;

    return false;
};


// ===========================
// GAME OVER TRIGGER
// ===========================
function GameOverTrigger() {
    Game.gameOver = true;
    AudioSys.play("hit");
    AudioSys.stopBG();

    if (window.SaveSys) SaveSys.save();
}
