// ===========================
// SAVE.JS - Save/Stats System
// ===========================

window.SaveSys = {
    stats: { totalGames: 0, totalPoints: 0, bestCombo: 0 },
    load() {
        const s = localStorage.getItem('fb_save');
        if (s) Object.assign(this.stats, JSON.parse(s));
    },
    save() { localStorage.setItem('fb_save', JSON.stringify(this.stats)); }
};


// ===========================
// EXPORT SAVE → JSON String
// ===========================
SaveSys.export = function () {
    const data = {
        stats: Game.stats,
        achievements: (window.Achievements && Achievements.unlocked) || {},
        highscore: Game.highscore
    };

    return JSON.stringify(data, null, 2);
};


// ===========================
// IMPORT SAVE FROM JSON
// ===========================
SaveSys.import = function (json) {
    try {
        const data = JSON.parse(json);

        if (!data.stats) return false;

        Game.stats = data.stats;
        Game.highscore = data.highscore || Game.highscore;

        // achievements
        if (window.Achievements && data.achievements) {
            for (let key in data.achievements) {
                Achievements.unlocked[key] = data.achievements[key];
            }
            if (Achievements.save) Achievements.save();
        }

        SaveSys.save();

        return true;

    } catch (err) {
        console.error('Import error:', err);
        return false;
    }
};
