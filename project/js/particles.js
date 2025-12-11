// ===========================
// PARTICLES.JS - Particle System
// ===========================

window.Particles = {
    list: [],
    add(p) { 
        if (!p.maxLife) p.maxLife = p.life || 60;
        if (!p.color) p.color = '#FFD700';
        if (!p.size) p.size = 16;
        this.list.push(p); 
    },
    update(dt) {
        for (let i = this.list.length - 1; i >= 0; i--) {
            const p = this.list[i];
            p.life -= dt;
            p.x += (p.vx || 0) * dt;
            p.y += (p.vy || 0) * dt;
            if (p.life <= 0) this.list.splice(i, 1);
        }
    },
    draw(ctx) {
        for (const p of this.list) {
            const alpha = Math.max(0, p.life / (p.maxLife || 60));
            ctx.globalAlpha = alpha;
            
            if (p.text) {
                // Text shadow for better visibility
                ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
                ctx.font = (p.size || 16) + "px 'Press Start 2P'";
                ctx.textAlign = 'center';
                ctx.fillText(p.text, p.x + 2, p.y + 2);
                
                // Main text
                ctx.fillStyle = p.color || '#FFD700';
                ctx.fillText(p.text, p.x, p.y);
            } else {
                // Particle dot with glow effect
                ctx.fillStyle = p.color || '#FFD700';
                ctx.beginPath();
                ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1;
    }
};
