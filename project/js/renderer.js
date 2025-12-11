// ===========================
// RENDERER.JS - Rendering System
// ===========================

window.drawBirdSprite = function (ctx, b, W, H) {
    if (Assets.images && Assets.images.flappybird) {
        ctx.save();
        ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
        ctx.rotate(b.rot);
        ctx.drawImage(Assets.images.flappybird, -b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
        return;
    }
    drawBirdFallback(ctx, b);
};

window.drawPipeSprite = function (ctx, x, y, top, pipeWidth) {
    const which = top ? 'pipeTop' : 'pipeBottom';
    if (Assets.images && Assets.images[which]) {
        try {
            const img = Assets.images[which];
            if (img && img.complete && img.naturalWidth > 0) {
                ctx.drawImage(img, x, y, pipeWidth, 320);
                return;
            } else {
                console.warn(`Pipe image \"${which}\" not ready:`, { complete: img?.complete, naturalWidth: img?.naturalWidth });
            }
        } catch (e) { console.warn('Pipe draw error:', e); }
    } else {
        console.warn('Pipe image not found:', which);
    }
    drawPipeFallback(ctx, x, y, pipeWidth);
};

window.drawBGSprite = function (ctx, W, H) {
    if (Assets.images && Assets.images.bgDay) {
        ctx.drawImage(Assets.images.bgDay, 0, 0, W, H);
        return;
    }
    drawBackgroundProcedural(ctx, W, H);
};

// ===========================
// MAIN RENDERER FUNCTION
// ===========================
window.Renderer = {
    draw: function (ctx, W, H) {
        // Draw background
        drawBGSprite(ctx, W, H);

        // Draw pipes
        for (let pipe of Game.pipes) {
            drawPipeSprite(ctx, pipe.x, pipe.y, true, Game.pipeWidth);
            drawPipeSprite(ctx, pipe.x, pipe.y + 320 + Game.pipeGap, false, Game.pipeWidth);
        }

        // Draw bird
        drawBirdSprite(ctx, Game.bird, W, H);

        // Draw score
        ctx.fillStyle = 'white';
        ctx.font = 'bold 24px Arial';
        ctx.fillText('Score: ' + Math.floor(Game.score), 10, 30);

        // Draw pause/game over overlay
        if (Game.paused || Game.gameOver) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, W, H);

            ctx.fillStyle = 'white';
            ctx.font = 'bold 32px Arial';
            ctx.textAlign = 'center';

            if (Game.gameOver) {
                ctx.fillText('GAME OVER', W / 2, H / 2 - 40);
                ctx.font = 'bold 20px Arial';
                ctx.fillText('Final Score: ' + Math.floor(Game.score), W / 2, H / 2 + 20);
                ctx.fillText('Press SPACE to restart', W / 2, H / 2 + 80);
            } else if (Game.paused) {
                ctx.fillText('PAUSED', W / 2, H / 2);
                ctx.font = 'bold 20px Arial';
                ctx.fillText('Press SPACE to resume', W / 2, H / 2 + 80);
            }

            ctx.textAlign = 'left';
        }
    }
};