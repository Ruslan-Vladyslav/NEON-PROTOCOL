import {
    UI_FONT,
    MONO_FONT,
    drawTechBackground,
    createPanel,
    createNeonButton
} from "../systems/UIHelper.js";

const Phaser = window.Phaser;

export default class HowToPlayScene extends Phaser.Scene {
    constructor() {
        super("HowToPlayScene");
    }

    init(data) {
        this.returnTo = data?.returnTo || "MenuScene";
        this.isOverlay = Boolean(data?.overlay);
    }

    create() {
        this.scene.bringToTop();
        const { width, height } = this.scale;

        if (this.isOverlay) {
            this.add.rectangle(width / 2, height / 2, width, height, 0x050812, 0.88)
                .setInteractive()
                .setDepth(1);
        } else {
            drawTechBackground(this, 0x00eaff);
        }

        createPanel(this, width / 2, height / 2, 810, 470, {
            fillColor: 0x08101f,
            fillAlpha: 0.96,
            borderColor: 0x00eaff,
            accentColor: 0xff9b42,
            depth: 5
        });

        this.add.text(width / 2, 68, "HOW TO PLAY // BRIEFING", {
            fontFamily: UI_FONT,
            fontSize: "26px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setOrigin(0.5).setDepth(10);

        this.add.text(112, 108, "СЮЖЕТ ТА МЕТА МІСІЇ", {
            fontFamily: MONO_FONT,
            fontSize: "14px",
            fontStyle: "bold",
            color: "#ff9b42"
        }).setDepth(10);

        const storyText =
            "2147 рік. Експериментальна дослідницька станція вийшла з-під контролю,\n" +
            "а бойові роботи захопили всі 5 секторів комплексу.\n\n" +
            "Ви — останній оператор станції:\n" +
            "• Пройдіть 5 секторів (по 2 кімнати та 4 хвилі в кожному).\n" +
            "• Після 2-ї хвилі відкривається шлюз [E] до наступної кімнати.\n" +
            "• Перед кожною хвилею доступний Кібер-Арсенал [B] для купівлі чи\n" +
            "  продажу зброї, щитів на 1 хвилю та спец-гранат.\n" +
            "• Здолайте фінального боса CORE GUARDIAN у 5-му секторі!";

        this.add.text(112, 132, storyText, {
            fontFamily: UI_FONT,
            fontSize: "13px",
            color: "#cfe0f5",
            lineSpacing: 5,
            wordWrap: { width: 358 }
        }).setDepth(10);

        this.add.text(500, 108, "КЕРУВАННЯ ОПЕРАТОРА", {
            fontFamily: MONO_FONT,
            fontSize: "14px",
            fontStyle: "bold",
            color: "#d66bff"
        }).setDepth(10);

        const controls = [
            ["W A S D", "Рух персонажа"],
            ["МИША / ЛКМ", "Прицілювання та стрільба"],
            ["Q або 1-5", "Зміна купленої зброї"],
            ["G / R", "Кидок гранати / Тип гранати"],
            ["SPACE", "Швидкий ривок (ухилення)"],
            ["E", "Перехід через портал"],
            ["ESC", "Меню паузи"]
        ];

        controls.forEach(([key, desc], idx) => {
            const y = 144 + idx * 35;
            const keyBg = this.add.rectangle(548, y, 96, 26, 0x0b2238)
                .setStrokeStyle(1.5, 0x00eaff, 0.9)
                .setDepth(10);
            this.add.text(keyBg.x, keyBg.y, key, {
                fontFamily: MONO_FONT,
                fontSize: "11px",
                fontStyle: "bold",
                color: "#00eaff"
            }).setOrigin(0.5).setDepth(11);

            this.add.text(608, y, desc, {
                fontFamily: UI_FONT,
                fontSize: "13px",
                color: "#e2edf9"
            }).setOrigin(0, 0.5).setDepth(10);
        });

        this.add.text(
            width / 2,
            416,
            "ПОРАДА: Під час ривка (SPACE) ви тимчасово невразливі! Нову зброю можна перемикати клавішею Q.",
            {
                fontFamily: MONO_FONT,
                fontSize: "11px",
                color: "#44ff88"
            }
        ).setOrigin(0.5).setDepth(10);

        const goBack = () => {
            if (this.isOverlay) {
                this.scene.stop();
                this.scene.launch(this.returnTo);
                this.scene.bringToTop(this.returnTo);
            } else {
                this.scene.start(this.returnTo);
            }
        };

        createNeonButton(this, width / 2, 462, "BACK", goBack, {
            width: 190,
            height: 38,
            accent: 0x00eaff,
            depth: 12
        });

        this.time.delayedCall(150, () => {
            this.input.keyboard.once("keydown-ESC", goBack);
        });
    }
}
