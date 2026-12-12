import BootScene from "./scenes/BootScene.js";
import MenuScene from "./scenes/MenuScene.js";
import DifficultyScene from "./scenes/DifficultyScene.js";
import CustomizeScene from "./scenes/CustomizeScene.js";
import RecordsScene from "./scenes/RecordsScene.js";
import CreditsScene from "./scenes/CreditsScene.js";
import GameScene from "./scenes/GameScene.js";
import ShopScene from "./scenes/ShopScene.js";
import PauseScene from "./scenes/PauseScene.js";
import UpgradeScene from "./scenes/UpgradeScene.js";
import BonusesScene from "./scenes/BonusesScene.js";
import HowToPlayScene from "./scenes/HowToPlayScene.js";
import SettingsScene from "./scenes/SettingsScene.js";
import ControlsScene from "./scenes/ControlsScene.js";
import GameOverScene from "./scenes/GameOverScene.js";
import VictoryScene from "./scenes/VictoryScene.js";

const config = {
    type: Phaser.AUTO,

    width: 960,
    height: 540,

    parent: "game-container",
    backgroundColor: "#060a14",

    pixelArt: true,
    roundPixels: true,
    antialias: false,

    physics: {
        default: "arcade",
        arcade: {
            debug: false
        }
    },

    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },

    scene: [
        BootScene,
        MenuScene,
        DifficultyScene,
        CustomizeScene,
        RecordsScene,
        CreditsScene,
        GameScene,
        ShopScene,
        PauseScene,
        UpgradeScene,
        BonusesScene,
        HowToPlayScene,
        SettingsScene,
        ControlsScene,
        GameOverScene,
        VictoryScene
    ]
};

window.__NEON_GAME__ = new Phaser.Game(config);
