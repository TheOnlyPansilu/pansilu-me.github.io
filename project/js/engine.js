// ===========================
// ENGINE.JS - Game Logic & State
// ===========================

window.Game = {
    width: 400,
    height: 650,
    canvas: document.getElementById('gameCanvas'),
    ctx: null,

    // Game state
    bird: { x: 80, y: 325 - 12, w: 34, h: 24, vy: 0, rot: 0 },
    pipes: [],

    // Physics
    gravity: 0.5,
    flapPower: -8.5,
    pipeGap: 130,
    pipeWidth: 60,
    pipeSpeed: -2.2,
    spawnInterval: 1500,
    spawnTimer: 0,
    minPipeY: -250,
    maxPipeY: -120,

    // Scoring
    score: 0,
    highscore: parseInt(localStorage.getItem('fb_high') || '0', 10),
    combo: 0,
    comboTimer: 0,
    maxComboTime: 120,
    stats: { totalGames: 0, totalPoints: 0, bestCombo: 0 },

    // Game flags
    gameOver: false,
    paused: false,
    started: false,
    muted: localStorage.getItem('fb_muted') === 'true',

    // Timing
    lastTime: performance.now(),
    dt: 1,

    // Settings
    settingsOpen: false,

    init() {
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        // Load saved settings
        if (window.Settings) Settings.load();
        if (window.SaveSys) SaveSys.load();
        if (window.Achievements && Achievements.load) Achievements.load();

        // Initialize systems
        if (window.AudioSys) {
            AudioSys.muted = this.muted;
            AudioSys.init();
        }

        // Hide loading screen
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) loadingScreen.classList.add('hidden');

        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    },

    reset() {
        this.bird.x = 80;
        this.bird.y = this.height / 2 - 12;
        this.bird.vy = 0;
        this.bird.rot = 0;
        this.pipes = [];
        this.score = 0;
        this.combo = 0;
        this.comboTimer = 0;
        this.gameOver = false;
        this.paused = false;
        this.started = false;
        this.spawnTimer = 0;
        this.settingsOpen = false;
        if (window.SaveSys) SaveSys.save();
    },

    start() {
        this.started = true;
        this.gameOver = false;
        this.spawnTimer = 0;
        this.pipes = [];
        if (window.AudioSys && !this.muted) AudioSys.playBG();
    },

    flap() {
        if (!this.started) this.start();
        if (this.gameOver) { this.reset(); return; }
        if (this.paused) { this.paused = false; if (window.AudioSys && !this.muted) AudioSys.playBG(); return; }
        this.bird.vy = this.flapPower;
        this.bird.rot = -0.5;
        if (window.AudioSys && !this.muted) AudioSys.play('flap');
    },

    update(dt) {
        if (!this.started || this.paused || this.gameOver) return;

        // Bird physics
        this.bird.vy += this.gravity * dt;
        this.bird.y += this.bird.vy * dt;
        this.bird.rot += ((this.bird.vy < 0 ? -0.5 : 0.5) - this.bird.rot) * 0.08;

        // Collision with ground
        if (this.bird.y + this.bird.h > this.height - 60) {
            this.bird.y = this.height - 60 - this.bird.h;
            this.onHit();
            return;
        }

        // Collision with ceiling
        if (this.bird.y < -20) { this.bird.y = -20; this.bird.vy = 0; }

        // Pipe logic
        for (let p of this.pipes) {
            p.x += this.pipeSpeed * dt;
            const pipeLeft = p.x, pipeRight = p.x + this.pipeWidth;
            const topBottom = p.y + 320;
            const bottomTop = p.y + 320 + this.pipeGap;

            // Scoring
            if (!p.passed && this.bird.x > p.x + this.pipeWidth) {
                p.passed = true;
                this.score += 1;
                this.combo++;
                this.comboTimer = this.maxComboTime;
                if (window.AudioSys && !this.muted) AudioSys.play('point');
                if (window.Particles) Particles.add({ x: p.x + this.pipeWidth / 2, y: this.bird.y, vx: (Math.random() - 0.5) * 2, vy: -2, life: 60, maxLife: 60, text: '+1', color: '#FFD700' });
            }

            // Collision
            const birdLeft = this.bird.x, birdRight = this.bird.x + this.bird.w;
            const birdTop = this.bird.y, birdBottom = this.bird.y + this.bird.h;
            if (birdRight > pipeLeft && birdLeft < pipeRight) {
                if (birdTop < topBottom || birdBottom > bottomTop) {
                    this.onHit();
                    return;
                }
            }
        }

        // Remove off-screen pipes
        this.pipes = this.pipes.filter(p => p.x > -this.pipeWidth - 10);

        // Spawn pipes
        this.spawnTimer += dt * 16.67;
        if (this.spawnTimer >= this.spawnInterval) {
            const y = this.minPipeY + Math.random() * (this.maxPipeY - this.minPipeY);
            this.pipes.push({ x: this.width, y: y, passed: false });
            this.spawnTimer = 0;
        }

        // Combo timeout
        if (this.combo > 1) {
            this.comboTimer -= 1 * dt;
            if (this.comboTimer <= 0) {
                if (this.combo > this.stats.bestCombo) {
                    this.stats.bestCombo = this.combo;
                }
                this.combo = 0;
            }
        }

        // Update particles
        if (window.Particles) Particles.update(dt);

        // Achievements update
        if (window.Achievements && Achievements.update) Achievements.update();
    },

    onHit() {
        if (!this.gameOver) {
            this.gameOver = true;
            this.stats.totalGames++;
            this.stats.totalPoints += this.score;
            if (window.SaveSys) {
                SaveSys.stats.totalGames = this.stats.totalGames;
                SaveSys.stats.totalPoints = this.stats.totalPoints;
                SaveSys.save();
            }
            if (window.AudioSys && !this.muted) AudioSys.play('hit');
            if (window.AudioSys) AudioSys.stopBG();
            if (this.score > this.highscore) {
                this.highscore = this.score;
                localStorage.setItem('fb_high', this.highscore.toString());
            }
        }
    },

    draw() {
        if (!this.ctx) return;

        // Background
        if (Assets && Assets.loaded) {
            if (window.drawBGSprite) drawBGSprite(this.ctx, this.width, this.height);
        } else {
            if (window.drawBackgroundProcedural) drawBackgroundProcedural(this.ctx, this.width, this.height);
        }

        // Pipes
        for (let p of this.pipes) {
            if (window.drawPipeSprite) {
                drawPipeSprite(this.ctx, p.x, p.y, true, this.pipeWidth);
                drawPipeSprite(this.ctx, p.x, p.y + 320 + this.pipeGap, false, this.pipeWidth);
            }
        }

        // Bird
        if (window.drawBirdSprite) drawBirdSprite(this.ctx, this.bird, this.width, this.height);

        // Score - Bottom Left
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        this.ctx.fillRect(8, this.height - 50, 120, 42);
        this.ctx.fillStyle = '#fff';
        this.ctx.font = "24px 'Press Start 2P'";
        this.ctx.textAlign = 'left';
        this.ctx.fillText('SCORE', 12, this.height - 30);
        this.ctx.font = "20px 'Press Start 2P'";
        this.ctx.fillText(Math.floor(this.score), 12, this.height - 10);
        this.ctx.restore();

        // High Score - Bottom Right
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        this.ctx.fillRect(this.width - 128, this.height - 50, 120, 42);
        this.ctx.fillStyle = '#FFD700';
        this.ctx.font = "12px 'Press Start 2P'";
        this.ctx.textAlign = 'left';
        this.ctx.fillText('HI-SCORE', this.width - 124, this.height - 30);
        this.ctx.font = "20px 'Press Start 2P'";
        this.ctx.fillText(this.highscore, this.width - 124, this.height - 10);
        this.ctx.restore();

        // UI Buttons (always on top)
        this.drawUI();

        // Particles (above overlays)
        if (window.Particles) Particles.draw(this.ctx);

        // Achievements popup (above game but below overlays)
        if (window.Achievements && Achievements.draw) Achievements.draw(this.ctx);

        // Settings panel (above game overlays)
        if (this.settingsOpen) {
            this.drawSettingsPanel();
        }

        // Start overlay (only if not in settings)
        if (!this.started && !this.settingsOpen) {
            this.ctx.save();
            this.ctx.fillStyle = 'rgba(0,0,0,0.7)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            this.ctx.fillStyle = '#FFD700';
            this.ctx.font = "20px 'Press Start 2P'";
            this.ctx.textAlign = 'center';
            this.ctx.fillStyle = '#fff';
            this.ctx.font = "14px 'Press Start 2P'";
            this.ctx.fillText('to start', this.width / 2, this.height / 2 + 10);
            this.ctx.restore();
        }

        // Game over overlay (only if not in settings)
        if (this.gameOver && !this.settingsOpen) {
            this.ctx.save();
            this.ctx.fillStyle = 'rgba(0,0,0,0.85)';
            this.ctx.fillRect(0, 0, this.width, this.height);

            // Game Over Text with shadow
            this.ctx.fillStyle = '#000';
            this.ctx.font = "32px 'Press Start 2P'";
            this.ctx.textAlign = 'center';
            this.ctx.fillText('GAME OVER', this.width / 2 + 2, this.height / 2 - 18);
            this.ctx.fillStyle = '#ff4e4e';
            this.ctx.fillText('GAME OVER', this.width / 2, this.height / 2 - 20);

            // Final Score
            this.ctx.fillStyle = '#fff';
            this.ctx.font = "14px 'Press Start 2P'";
            this.ctx.fillText('Final Score: ' + Math.floor(this.score), this.width / 2, this.height / 2 + 10);

            // Restart instruction
            this.ctx.fillStyle = '#FFD700';
            this.ctx.font = "10px 'Press Start 2P'";
            this.ctx.fillText('Tap / Click / Press Space to Restart', this.width / 2, this.height / 2 + 35);
            this.ctx.restore();
        }
    },

    drawUI() {
        const ctx = this.ctx;
        ctx.save();

        // Larger buttons for mobile (40x40 touch targets)
        const buttonSize = 40;
        const buttonPadding = 10;

        // Settings button (gear icon) - Top Left
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(buttonPadding - 2, buttonPadding - 2, buttonSize + 4, buttonSize + 4);
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(buttonPadding, buttonPadding, buttonSize, buttonSize);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeRect(buttonPadding, buttonPadding, buttonSize, buttonSize);
        // Draw gear icon
        ctx.fillStyle = '#000';
        ctx.font = "20px 'Press Start 2P'";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚙', buttonPadding + buttonSize / 2, buttonPadding + buttonSize / 2);

        // Mute button - Top Left (next to settings)
        const muteX = buttonPadding * 2 + buttonSize;
        const muteColor = (window.AudioSys && AudioSys.muted) ? '#FF6B6B' : '#51CF66';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(muteX - 2, buttonPadding - 2, buttonSize + 4, buttonSize + 4);
        ctx.fillStyle = muteColor;
        ctx.fillRect(muteX, buttonPadding, buttonSize, buttonSize);
        ctx.strokeStyle = '#000';
        ctx.strokeRect(muteX, buttonPadding, buttonSize, buttonSize);
        ctx.fillStyle = '#000';
        ctx.font = "20px 'Press Start 2P'";
        ctx.fillText((window.AudioSys && AudioSys.muted) ? '🔇' : '🔊', muteX + buttonSize / 2, buttonPadding + buttonSize / 2);

        // Fullscreen button - Top Right
        const fullscreenX = this.width - buttonPadding - buttonSize;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(fullscreenX - 2, buttonPadding - 2, buttonSize + 4, buttonSize + 4);
        ctx.fillStyle = '#4A90E2';
        ctx.fillRect(fullscreenX, buttonPadding, buttonSize, buttonSize);
        ctx.strokeStyle = '#000';
        ctx.strokeRect(fullscreenX, buttonPadding, buttonSize, buttonSize);
        ctx.fillStyle = '#fff';
        ctx.font = "18px 'Press Start 2P'";
        ctx.fillText('⛶', fullscreenX + buttonSize / 2, buttonPadding + buttonSize / 2);

        ctx.restore();
    },

    drawSettingsPanel() {
        const ctx = this.ctx;
        ctx.save();

        // Dark overlay background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.95)';
        ctx.fillRect(0, 0, this.width, this.height);

        const w = 340, h = 380, x = (this.width - w) / 2, y = (this.height - h) / 2;

        // Panel background with gradient effect
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 4;
        ctx.strokeRect(x, y, w, h);

        // Inner border
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);

        // Title with shadow
        ctx.fillStyle = '#000';
        ctx.font = "18px 'Press Start 2P'";
        ctx.textAlign = 'center';
        ctx.fillText('SETTINGS', this.width / 2 + 2, y + 32);
        ctx.fillStyle = '#FFD700';
        ctx.fillText('SETTINGS', this.width / 2, y + 30);

        ctx.textAlign = 'left';
        ctx.font = "11px 'Press Start 2P'";
        const lineHeight = 40;
        let currentY = y + 70;

        // Mute setting (clickable toggle button)
        ctx.fillStyle = '#fff';
        ctx.fillText('MUTE:', x + 20, currentY);
        const muteColor = (window.AudioSys && AudioSys.muted) ? '#FF6B6B' : '#51CF66';
        ctx.fillStyle = muteColor;
        ctx.fillRect(x + w - 80, currentY - 15, 60, 22);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + w - 80, currentY - 15, 60, 22);
        ctx.fillStyle = '#000';
        ctx.font = "10px 'Press Start 2P'";
        ctx.textAlign = 'center';
        ctx.fillText((window.AudioSys && AudioSys.muted) ? 'ON' : 'OFF', x + w - 50, currentY - 2);
        // Add tap hint
        ctx.fillStyle = '#888';
        ctx.font = "8px 'Press Start 2P'";
        ctx.textAlign = 'left';
        ctx.fillText('(tap to toggle)', x + 20, currentY + 12);

        // Theme setting (clickable row)
        currentY += lineHeight;
        ctx.textAlign = 'left';
        ctx.font = "11px 'Press Start 2P'";
        ctx.fillStyle = '#fff';
        ctx.fillText('THEME:', x + 20, currentY);
        if (window.Settings) {
            const themes = ['Day', 'Night', 'Alt'];
            ctx.fillStyle = '#FFD700';
            ctx.fillText(themes[Settings.options.theme || 0], x + w - 80, currentY);
        }
        // Add tap hint
        ctx.fillStyle = '#888';
        ctx.font = "8px 'Press Start 2P'";
        ctx.fillText('(tap row to change)', x + 20, currentY + 12);

        // Bird skin setting (clickable row)
        currentY += lineHeight;
        ctx.fillStyle = '#fff';
        ctx.font = "11px 'Press Start 2P'";
        ctx.fillText('BIRD SKIN:', x + 20, currentY);
        if (window.Settings) {
            const birds = ['Type 1', 'Type 2', 'Type 3'];
            ctx.fillStyle = '#FFD700';
            ctx.fillText(birds[Settings.options.birdSkin || 0], x + w - 80, currentY);
        }
        // Add tap hint
        ctx.fillStyle = '#888';
        ctx.font = "8px 'Press Start 2P'";
        ctx.fillText('(tap row to change)', x + 20, currentY + 12);

        // Pipe skin setting (clickable row)
        currentY += lineHeight;
        ctx.fillStyle = '#fff';
        ctx.font = "11px 'Press Start 2P'";
        ctx.fillText('PIPE SKIN:', x + 20, currentY);
        if (window.Settings) {
            const pipes = ['Green', 'Wood', 'Stone'];
            ctx.fillStyle = '#FFD700';
            ctx.fillText(pipes[Settings.options.pipeSkin || 0], x + w - 80, currentY);
        }
        // Add tap hint
        ctx.fillStyle = '#888';
        ctx.font = "8px 'Press Start 2P'";
        ctx.fillText('(tap row to change)', x + 20, currentY + 12);

        // Instructions
        currentY += lineHeight + 10;
        ctx.fillStyle = '#888';
        ctx.font = "8px 'Press Start 2P'";
        ctx.fillText('Tap rows to change settings', x + 20, currentY);
        currentY += 15;
        ctx.fillText('Or use Arrow Keys / M / ESC', x + 20, currentY);

        // Resume button with larger touch target for mobile
        const resumeY = y + h - 50;
        const resumeW = 140; // Larger for mobile
        const resumeH = 45; // Larger for mobile
        ctx.fillStyle = '#2d7a2d';
        ctx.fillRect(x + w / 2 - resumeW / 2, resumeY, resumeW, resumeH);
        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(x + w / 2 - resumeW / 2 + 2, resumeY + 2, resumeW - 4, resumeH - 4);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + w / 2 - resumeW / 2, resumeY, resumeW, resumeH);
        ctx.fillStyle = '#000';
        ctx.font = "12px 'Press Start 2P'";
        ctx.textAlign = 'center';
        ctx.fillText('RESUME', x + w / 2, resumeY + 28);

        ctx.restore();
    },

    loop(t) {
        const dt = Math.max(0.5, Math.min(2.5, (t - this.lastTime) / 16.67));
        this.dt = dt;
        this.lastTime = t;

        this.update(dt);
        this.draw();

        requestAnimationFrame((t) => this.loop(t));
    }
};
