// ===========================
// ACHIEVEMENTS.JS - Achievements
// ===========================

window.Achievements = {
    unlocked: {},
    popup: null,
    popupTimer: 0,

    // Load achievements from localStorage
    load() {
        const saved = localStorage.getItem('fb_achievements');
        if (saved) {
            try {
                this.unlocked = JSON.parse(saved);
            } catch (e) {
                this.unlocked = {};
            }
        }
    },

    checkAll() {
        if (!window.Game || !window.SaveSys) return;

        // First game played
        if (SaveSys.stats.totalGames >= 1 && !this.unlocked.first_game) {
            this.unlock('first_game', 'First Flight', 'Play your first game!');
        }

        // Play 10 games
        if (SaveSys.stats.totalGames >= 10 && !this.unlocked.play_10) {
            this.unlock('play_10', 'Dedicated Player', 'Play 10 games!');
        }

        // Play 50 games
        if (SaveSys.stats.totalGames >= 50 && !this.unlocked.play_50) {
            this.unlock('play_50', 'Veteran', 'Play 50 games!');
        }

        // Score achievements
        if (Game.score >= 10 && !this.unlocked.score_10) {
            this.unlock('score_10', 'Getting Started', 'Score 10 points!');
        }

        if (Game.score >= 25 && !this.unlocked.score_25) {
            this.unlock('score_25', 'On a Roll', 'Score 25 points!');
        }

        if (Game.score >= 50 && !this.unlocked.score_50) {
            this.unlock('score_50', 'Half Century', 'Score 50 points!');
        }

        if (Game.score >= 100 && !this.unlocked.score_100) {
            this.unlock('score_100', 'Century Master', 'Score 100 points!');
        }

        // Combo achievements
        if (Game.combo >= 5 && !this.unlocked.combo_5) {
            this.unlock('combo_5', 'Combo King', 'Get a 5x combo!');
        }

        if (Game.combo >= 10 && !this.unlocked.combo_10) {
            this.unlock('combo_10', 'Combo Master', 'Get a 10x combo!');
        }

        // High score achievements
        if (Game.highscore >= 25 && !this.unlocked.highscore_25) {
            this.unlock('highscore_25', 'High Flyer', 'Reach 25 high score!');
        }

        if (Game.highscore >= 50 && !this.unlocked.highscore_50) {
            this.unlock('highscore_50', 'Sky High', 'Reach 50 high score!');
        }

        if (Game.highscore >= 100 && !this.unlocked.highscore_100) {
            this.unlock('highscore_100', 'Legend', 'Reach 100 high score!');
        }
    }
};


// ===========================
// SAVE ACHIEVEMENTS
// ===========================
Achievements.save = function () {
    localStorage.setItem("fb_achievements", JSON.stringify(this.unlocked || {}));
};


// ===========================
// UNLOCK ACHIEVEMENT
// ===========================
Achievements.unlock = function (key, name, desc) {
    if (this.unlocked[key]) return;

    this.unlocked[key] = true;
    this.save();

    Achievements.popup = {
        key: key,
        name: name || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        desc: desc || 'Achievement unlocked!'
    };
    Achievements.popupTimer = 180;

    // Play achievement sound if available
    if (window.AudioSys && !AudioSys.muted) {
        AudioSys.play('point');
    }
};


// ===========================
// CHECK CONDITIONS (called during gameplay)
// ===========================
Achievements.update = function () {
    if (!window.Game || !window.SaveSys) return;

    // Check all achievement conditions
    this.checkAll();

    // Display animation timer
    if (this.popupTimer > 0) {
        this.popupTimer--;
    }
};


// ===========================
// DRAW POPUP
// ===========================
Achievements.draw = function (ctx) {
    if (!this.popup || this.popupTimer <= 0 || !window.Game) return;

    const a = this.popup;
    const fadeIn = Math.min(1, (180 - this.popupTimer) / 30);
    const fadeOut = this.popupTimer < 30 ? this.popupTimer / 30 : 1;
    const alpha = Math.min(fadeIn, fadeOut);

    ctx.save();
    ctx.globalAlpha = alpha;

    // Background with border
    const popupY = Game.height - 130;
    ctx.fillStyle = "rgba(0, 0, 0, 0.9)";
    ctx.fillRect(15, popupY, Game.width - 30, 110);
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 3;
    ctx.strokeRect(15, popupY, Game.width - 30, 110);

    // Title
    ctx.fillStyle = "#FFD700";
    ctx.font = "16px 'Press Start 2P'";
    ctx.textAlign = "center";
    ctx.fillText("ACHIEVEMENT UNLOCKED!", Game.width / 2, popupY + 28);

    // Achievement name
    ctx.fillStyle = "#fff";
    ctx.font = "12px 'Press Start 2P'";
    ctx.fillText(a.name || 'Achievement', Game.width / 2, popupY + 50);

    // Achievement description
    ctx.fillStyle = "#aaa";
    ctx.font = "8px 'Press Start 2P'";
    ctx.fillText(a.desc || '', Game.width / 2, popupY + 70);

    ctx.restore();
};

// Initialize achievements on load
Achievements.load();
