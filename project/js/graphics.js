// ===========================
// GRAPHICS.JS - Procedural Fallback Graphics
// ===========================

window.drawBackgroundProcedural = function (ctx, W, H) {
    // Sky gradient
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#87CEEB');
    g.addColorStop(0.4, '#B0E0E6');
    g.addColorStop(0.7, '#98D8C8');
    g.addColorStop(1, '#90EE90');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    
    // Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    // Cloud 1
    ctx.beginPath();
    ctx.arc(60, 80, 12, 0, Math.PI * 2);
    ctx.arc(75, 80, 15, 0, Math.PI * 2);
    ctx.arc(90, 80, 12, 0, Math.PI * 2);
    ctx.fill();
    // Cloud 2
    ctx.beginPath();
    ctx.arc(250, 120, 10, 0, Math.PI * 2);
    ctx.arc(265, 120, 13, 0, Math.PI * 2);
    ctx.arc(280, 120, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Ground with gradient
    const groundG = ctx.createLinearGradient(0, H - 60, 0, H);
    groundG.addColorStop(0, '#7CB342');
    groundG.addColorStop(1, '#558B2F');
    ctx.fillStyle = groundG;
    ctx.fillRect(0, H - 60, W, 60);
    
    // Ground border
    ctx.strokeStyle = '#4A7C59';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, H - 60, W, 2);
};

window.drawBirdFallback = function (ctx, b) {
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
    ctx.rotate(b.rot);
    ctx.fillStyle = '#FFD700'; ctx.fillRect(-b.w / 2 + 6, -b.h / 2 + 4, 20, 14);
    ctx.fillStyle = '#FFF'; ctx.fillRect(-b.w / 2 + 20, -b.h / 2 + 2, 4, 4);
    ctx.fillStyle = '#000'; ctx.fillRect(-b.w / 2 + 21, -b.h / 2 + 3, 2, 2);
    ctx.fillStyle = '#FF8C00'; ctx.fillRect(-b.w / 2 + 24, -b.h / 2 + 8, 4, 2);
    ctx.restore();
};

window.drawPipeFallback = function (ctx, x, y, pipeWidth) {
    ctx.fillStyle = '#2d5016';
    ctx.fillRect(x, y, pipeWidth, 320);
    ctx.strokeStyle = '#1a3a0a';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, pipeWidth, 320);
};
