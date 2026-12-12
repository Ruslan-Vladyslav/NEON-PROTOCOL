import SaveSystem from "./SaveSystem.js";

class AudioManager {
    constructor() {
        this.settings = SaveSystem.loadSettings();
        this.currentMusic = null;
        this.currentMusicKey = null;
        this.game = null;
        this.lastSfxTimes = {};
    }

    init(game) {
        this.game = game;
        this.settings = SaveSystem.loadSettings();
    }

    getEffectiveMusicVolume() {
        return this.settings.musicMuted ? 0 : this.settings.musicVolume;
    }

    getEffectiveSfxVolume() {
        return this.settings.sfxMuted ? 0 : this.settings.sfxVolume;
    }

    setMusicVolume(value) {
        this.settings.musicVolume = Math.max(0, Math.min(1, value));
        if (this.settings.musicVolume > 0 && this.settings.musicMuted) {
            this.settings.musicMuted = false;
        }
        SaveSystem.saveSettings(this.settings);
        this.applyMusicVolume();
    }

    setSfxVolume(value) {
        this.settings.sfxVolume = Math.max(0, Math.min(1, value));
        if (this.settings.sfxVolume > 0 && this.settings.sfxMuted) {
            this.settings.sfxMuted = false;
        }
        SaveSystem.saveSettings(this.settings);
    }

    toggleMusicMute() {
        this.settings.musicMuted = !this.settings.musicMuted;
        SaveSystem.saveSettings(this.settings);
        this.applyMusicVolume();
        return this.settings.musicMuted;
    }

    toggleSfxMute() {
        this.settings.sfxMuted = !this.settings.sfxMuted;
        SaveSystem.saveSettings(this.settings);
        return this.settings.sfxMuted;
    }

    applyMusicVolume() {
        if (this.currentMusic && this.currentMusic.setVolume) {
            this.currentMusic.setVolume(this.getEffectiveMusicVolume() * 0.55);
        }
    }

    playMusic(scene, key, forceRestart = false) {
        if (!scene || !scene.sound) return;
        if (!scene.cache.audio.exists(key)) return;

        if (this.currentMusicKey === key && this.currentMusic && !forceRestart) {
            if (!this.currentMusic.isPlaying) {
                this.currentMusic.play();
            }
            this.applyMusicVolume();
            return;
        }

        this.stopMusic();

        try {
            const music = scene.sound.add(key, {
                loop: true,
                volume: this.getEffectiveMusicVolume() * 0.55
            });
            music.play();
            this.currentMusic = music;
            this.currentMusicKey = key;
        } catch {

        }
    }

    stopMusic() {
        if (this.currentMusic) {
            try {
                this.currentMusic.stop();
                this.currentMusic.destroy();
            } catch {
                
            }
            this.currentMusic = null;
            this.currentMusicKey = null;
        }
    }

    playSfx(scene, key, options = {}) {
        const vol = this.getEffectiveSfxVolume();
        if (vol <= 0 || !scene || !scene.sound) return;
        if (!scene.cache.audio.exists(key)) return;

        const minGap = options.minGap ?? 0;
        if (minGap > 0) {
            const now = performance.now();
            if (now - (this.lastSfxTimes[key] || 0) < minGap) {
                return;
            }
            this.lastSfxTimes[key] = now;
        }

        try {
            scene.sound.play(key, {
                volume: Math.min(1, vol * (options.volume ?? 0.65)),
                rate: options.rate ?? 1,
                detune: options.detune ?? 0
            });
        } catch {
            
        }
    }

    playPlayerShoot(scene) {
        const keys = ["sfx_shoot_1", "sfx_shoot_2", "sfx_shoot_3"];
        const pick = keys[Math.floor(Math.random() * keys.length)];
        this.playSfx(scene, pick, {
            volume: 0.45,
            rate: 0.96 + Math.random() * 0.1,
            minGap: 45
        });
    }

    playEnemyShoot(scene) {
        this.playSfx(scene, "sfx_shoot_destroy", {
            volume: 0.28,
            rate: 1.1 + Math.random() * 0.15,
            minGap: 70
        });
    }

    playHit(scene, isCrit = false) {
        this.playSfx(scene, "sfx_hit", {
            volume: isCrit ? 0.58 : 0.36,
            rate: isCrit ? 1.35 : 0.95 + Math.random() * 0.15,
            minGap: 40
        });
    }

    playExplosion(scene, large = false) {
        const keys = ["sfx_explosion_1", "sfx_explosion_2", "sfx_explosion_3"];
        const pick = keys[Math.floor(Math.random() * keys.length)];
        this.playSfx(scene, pick, {
            volume: large ? 0.85 : 0.55,
            rate: large ? 0.82 : 0.95 + Math.random() * 0.12,
            minGap: large ? 0 : 45
        });
    }

    playPlayerDamage(scene) {
        const keys = ["sfx_window_hit_1", "sfx_window_hit_2"];
        const pick = keys[Math.floor(Math.random() * keys.length)];
        this.playSfx(scene, pick, { volume: 0.72, rate: 0.9 });
    }

    playGrenadeThrow(scene) {
        this.playSfx(scene, "sfx_sword_1", { volume: 0.6, rate: 1.15 });
    }

    playDash(scene) {
        this.playSfx(scene, "sfx_sword_2", { volume: 0.5, rate: 1.35 });
    }

    playPickupXP(scene) {
        this.playSfx(scene, "sfx_cure", {
            volume: 0.35,
            rate: 1.55 + Math.random() * 0.15,
            minGap: 35
        });
    }

    playMedkit(scene) {
        this.playSfx(scene, "sfx_cure", { volume: 0.7, rate: 1.0 });
    }

    playLevelUp(scene) {
        this.playSfx(scene, "sfx_alert", { volume: 0.68, rate: 1.25 });
        if (scene?.time) {
            scene.time.delayedCall(90, () => {
                this.playSfx(scene, "sfx_cure", { volume: 0.65, rate: 1.3 });
            });
        }
    }

    playUpgradeSelect(scene) {
        this.playSfx(scene, "sfx_cure", { volume: 0.7, rate: 1.2 });
    }

    playButtonClick(scene) {
        this.playSfx(scene, "sfx_no_ammo", { volume: 0.5, rate: 1.35 });
    }

    playVictory(scene) {
        this.playSfx(scene, "sfx_cure", { volume: 0.8, rate: 1.1 });
        this.playSfx(scene, "sfx_alert", { volume: 0.55, rate: 1.35 });
    }

    playDefeat(scene) {
        this.playSfx(scene, "sfx_death", { volume: 0.8, rate: 0.95 });
    }
}

const audioManager = new AudioManager();
export default audioManager;
