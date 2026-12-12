import audioManager from "./AudioManager.js";

const Phaser = window.Phaser;

export const UI_FONT = "'Segoe UI', Consolas, 'Trebuchet MS', sans-serif";
export const MONO_FONT = "Consolas, 'Courier New', monospace";

export function formatTime(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function drawTechBackground(scene, accent = 0x00eaff) {
    const { width, height } = scene.scale;

    scene.cameras.main.setBackgroundColor("#050912");

    const grid = scene.add.graphics().setDepth(0);
    grid.lineStyle(1, 0x11233c, 0.52);
    for (let x = 0; x <= width; x += 32) {
        grid.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y <= height; y += 32) {
        grid.lineBetween(0, y, width, y);
    }

    grid.lineStyle(1, accent, 0.12);
    for (let x = 0; x <= width; x += 160) {
        grid.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y <= height; y += 160) {
        grid.lineBetween(0, y, width, y);
    }

    const scanlines = scene.add.graphics().setDepth(1);
    scanlines.lineStyle(1, 0x000000, 0.22);
    for (let y = 0; y < height; y += 4) {
        scanlines.lineBetween(0, y, width, y);
    }

    const outerRing = scene.add.circle(width / 2, height / 2, 225, accent, 0.04)
        .setStrokeStyle(1, accent, 0.18)
        .setDepth(0);
    const glow = scene.add.circle(width / 2, height / 2, 165, accent, 0.08).setDepth(0);
    const innerGlow = scene.add.circle(width / 2, height / 2, 95, 0xd66bff, 0.06)
        .setStrokeStyle(1, 0xd66bff, 0.22)
        .setDepth(0);

    scene.tweens.add({
        targets: [glow, innerGlow, outerRing],
        scale: 1.1,
        alpha: 0.14,
        duration: 2600,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
    });

    for (let i = 0; i < 24; i++) {
        const px = Phaser.Math.Between(24, width - 24);
        const py = Phaser.Math.Between(24, height - 24);
        const color = i % 3 === 0 ? 0xff9b42 : i % 2 === 0 ? 0xd66bff : accent;
        const dot = scene.add.circle(px, py, Phaser.Math.Between(1, 2), color, 0.45).setDepth(1);

        scene.tweens.add({
            targets: dot,
            y: py - Phaser.Math.Between(18, 45),
            alpha: 0.1,
            duration: Phaser.Math.Between(2200, 4200),
            yoyo: true,
            repeat: -1,
            delay: Phaser.Math.Between(0, 1500)
        });
    }

    const frame = scene.add.graphics().setDepth(3);
    frame.lineStyle(2, accent, 0.72);
    const m = 14;
    const len = 30;
    frame.lineBetween(m, m, m + len, m);
    frame.lineBetween(m, m, m, m + len);
    frame.lineBetween(width - m, m, width - m - len, m);
    frame.lineBetween(width - m, m, width - m, m + len);
    frame.lineBetween(m, height - m, m + len, height - m);
    frame.lineBetween(m, height - m, m, height - m - len);
    frame.lineBetween(width - m, height - m, width - m - len, height - m);
    frame.lineBetween(width - m, height - m, width - m, height - m - len);

    scene.add.text(24, 20, "NEON-OS // 2147", {
        fontFamily: MONO_FONT,
        fontSize: "9px",
        color: "#436285"
    }).setDepth(3);

    scene.add.text(width - 24, 20, "SYS.LINK: ACTIVE", {
        fontFamily: MONO_FONT,
        fontSize: "9px",
        color: "#436285"
    }).setOrigin(1, 0).setDepth(3);
}

export function createPanel(scene, x, y, w, h, options = {}) {
    const fillColor = options.fillColor ?? 0x091224;
    const fillAlpha = options.fillAlpha ?? 0.93;
    const borderColor = options.borderColor ?? 0x00eaff;
    const borderAlpha = options.borderAlpha ?? 0.88;
    const depth = options.depth ?? 10;

    const container = scene.add.container(x, y).setDepth(depth);

    const outerGlow = scene.add.rectangle(0, 0, w + 6, h + 6, borderColor, 0.08);
    const bg = scene.add.rectangle(0, 0, w, h, fillColor, fillAlpha);
    bg.setStrokeStyle(1.5, borderColor, borderAlpha);

    const topGloss = scene.add.rectangle(0, -h / 2 + 2, w - 16, 2, borderColor, 0.35);

    const deco = scene.add.graphics();
    deco.lineStyle(2.5, options.accentColor ?? 0xff9b42, 0.95);
    const hw = w / 2;
    const hh = h / 2;
    const corner = 14;
    deco.lineBetween(-hw, -hh + corner, -hw, -hh);
    deco.lineBetween(-hw, -hh, -hw + corner, -hh);
    deco.lineBetween(hw - corner, -hh, hw, -hh);
    deco.lineBetween(hw, -hh, hw, -hh + corner);
    deco.lineBetween(-hw, hh - corner, -hw, hh);
    deco.lineBetween(-hw, hh, -hw + corner, hh);
    deco.lineBetween(hw - corner, hh, hw, hh);
    deco.lineBetween(hw, hh - corner, hw, hh);

    container.add([outerGlow, bg, topGloss, deco]);
    return container;
}

export function createNeonButton(scene, x, y, label, onClick, options = {}) {
    const w = options.width ?? 230;
    const h = options.height ?? 42;
    const accent = options.accent ?? 0x00eaff;
    const accentHex = options.accentHex ?? "#" + accent.toString(16).padStart(6, "0");
    const disabled = options.disabled ?? false;
    const fontSize = options.fontSize ?? "15px";
    const depth = options.depth ?? 20;

    const container = scene.add.container(x, y).setDepth(depth);
    if (options.scrollFactor !== undefined) {
        container.setScrollFactor(options.scrollFactor);
    }

    const baseFill = disabled ? 0x0b111c : (options.fillColor ?? 0x091d32);
    const hoverFill = options.hoverFill ?? 0x103d5e;
    const borderColor = disabled ? 0x2c3c52 : accent;

    const hoverGlow = scene.add.rectangle(0, 0, w + 6, h + 6, borderColor, 0);
    const bg = scene.add.rectangle(0, 0, w, h, baseFill, disabled ? 0.65 : 0.94);
    bg.setStrokeStyle(1.5, borderColor, disabled ? 0.45 : 0.92);

    const topHighlight = scene.add.rectangle(0, -h / 2 + 2, w - 10, 2, borderColor, disabled ? 0.1 : 0.28);
    const sideBar = scene.add.rectangle(-w / 2 + 5, 0, 4, h - 10, borderColor, disabled ? 0.35 : 1);

    const text = scene.add.text(0, 0, label, {
        fontFamily: UI_FONT,
        fontSize,
        fontStyle: "bold",
        color: disabled ? "#4c5d75" : accentHex,
        letterSpacing: 1
    }).setOrigin(0.5);

    if (options.scrollFactor !== undefined) {
        [hoverGlow, bg, topHighlight, sideBar, text].forEach(el => el.setScrollFactor(options.scrollFactor));
    }

    container.add([hoverGlow, bg, topHighlight, sideBar, text]);

    if (!disabled) {
        bg.setInteractive({ useHandCursor: true });

        bg.on("pointerover", () => {
            bg.setFillStyle(hoverFill, 0.98);
            hoverGlow.setFillStyle(borderColor, 0.18);
            text.setColor("#ffffff");
            scene.tweens.add({
                targets: container,
                scaleX: 1.03,
                scaleY: 1.03,
                duration: 90,
                ease: "Quad.easeOut"
            });
        });

        bg.on("pointerout", () => {
            bg.setFillStyle(baseFill, 0.94);
            hoverGlow.setFillStyle(borderColor, 0);
            text.setColor(accentHex);
            scene.tweens.add({
                targets: container,
                scaleX: 1,
                scaleY: 1,
                duration: 90,
                ease: "Quad.easeOut"
            });
        });

        bg.on("pointerdown", () => {
            audioManager.playButtonClick(scene);
            if (onClick) onClick();
        });
    }

    container.bg = bg;
    container.labelText = text;
    return container;
}
