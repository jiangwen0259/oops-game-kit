import { Color, Graphics } from "cc";
import { SmashLevelConfig, SmashToolConfig } from "../model/AccountModelComp";
import { HeroPresentationState } from "../model/HeroPresentationModelComp";
import { DemoWeaponCardRefs } from "./DemoViewLayoutHelper";

export class DemoViewRenderHelper {
    static drawBackground(g: Graphics, level: SmashLevelConfig, hpRatio: number) {
        g.clear();
        g.fillColor = new Color(16, 19, 27, 255); g.rect(-600, -360, 1200, 720); g.fill();
        g.fillColor = new Color(39, 46, 61, 255); g.roundRect(-560, 288, 330, 46, 14); g.roundRect(-280, 288, 240, 46, 14); g.roundRect(50, 288, 420, 46, 14); g.fill();
        g.fillColor = new Color(30, 35, 48, 240); g.roundRect(-270, -132, 540, 320, 26); g.fill();
        g.fillColor = new Color(28, 34, 45, 255); g.roundRect(-520, -344, 1040, 96, 26); g.fill();
        g.strokeColor = new Color(255, 160, 104, 220); g.lineWidth = 8; g.moveTo(-65, -40); g.lineTo(65, -40 + (1 - hpRatio) * 20); g.stroke();
        if (level.boss) { g.strokeColor = new Color(255, 90, 90, 190); g.lineWidth = 6; g.circle(0, 18, 178); g.stroke(); }
    }

    static drawWeaponCards(cards: DemoWeaponCardRefs[], tools: SmashToolConfig[], unlockedLevel: number, selectedId: string) {
        for (const card of cards) {
            const tool = tools.find(item => item.id === card.id) || tools[0];
            const unlocked = tool.unlockLevel <= unlockedLevel;
            const selected = selectedId === tool.id;
            card.graphics.clear();
            card.graphics.fillColor = selected ? new Color(255, 146, 72, 255) : unlocked ? new Color(54, 65, 90, 255) : new Color(41, 45, 54, 255);
            card.graphics.roundRect(-75, -42, 150, 84, 16); card.graphics.fill();
            card.graphics.fillColor = unlocked ? new Color(29, 34, 45, 255) : new Color(31, 33, 39, 255);
            card.graphics.roundRect(-69, -36, 138, 72, 14); card.graphics.fill();
            if (selected) { card.graphics.strokeColor = new Color(255, 229, 144, 255); card.graphics.lineWidth = 4; card.graphics.roundRect(-71, -38, 142, 76, 15); card.graphics.stroke(); }
            card.tip.string = unlocked ? (selected ? "已装备" : "点击切换") : `Lv.${tool.unlockLevel} 解锁`;
            card.tip.color = selected ? new Color(255, 205, 107, 255) : unlocked ? new Color(120, 231, 219, 255) : new Color(153, 158, 175, 255);
        }
    }

    static drawTarget(g: Graphics, level: SmashLevelConfig, stage: number) {
        const palette = this.palette(level, stage);
        const key = this.key(level.target);
        g.clear();
        g.fillColor = new Color(58, 68, 91, 255); g.roundRect(-190, -92, 380, 220, 22); g.fill();
        if (key === "tv") return this.drawTv(g, palette, stage);
        if (key === "keyboard") return this.drawKeyboard(g, palette, stage);
        if (key === "printer") return this.drawPrinter(g, palette, stage);
        this.drawCar(g, palette, stage);
    }

    static drawHero(g: Graphics, hero: HeroPresentationState) {
        g.clear();
        g.fillColor = new Color(48, 54, 70, 255); g.circle(0, 56, 52); g.fill();
        g.fillColor = hero.motion === "rage" ? new Color(255, 130, 130, 255) : new Color(232, 238, 255, 255); g.roundRect(-18, -36, 36, 98, 14); g.fill();
        g.strokeColor = this.hex(hero.accent); g.lineWidth = 8; g.moveTo(12, 18); g.lineTo(78, hero.motion === "easter_egg" ? 72 : 38); g.stroke();
        g.strokeColor = new Color(214, 224, 255, 255); g.lineWidth = 7; g.moveTo(-12, 18); g.lineTo(-60, 2); g.moveTo(-8, -34); g.lineTo(-38, -96); g.moveTo(8, -34); g.lineTo(42, -96); g.stroke();
    }

    private static drawTv(g: Graphics, p: Color[], s: number) {
        g.fillColor = new Color(54, 58, 70, 255); g.roundRect(-150, -62, 300, 156, 22); g.fill();
        g.fillColor = p[1]; g.roundRect(-132, -44, 264, 120, 16); g.fill();
        g.fillColor = s >= 3 ? new Color(255, 120, 120, 255) : p[2]; g.roundRect(-116, -28, 232, 88, 12); g.fill();
        g.fillColor = new Color(32, 36, 44, 255); g.roundRect(-36, -86, 72, 12, 6); g.fill(); g.circle(-62, -82, 8); g.circle(62, -82, 8); g.fill();
        g.strokeColor = new Color(16, 20, 28, 255); g.lineWidth = 5; g.moveTo(-38, -96); g.lineTo(-12, -74); g.lineTo(12, -74); g.lineTo(38, -96); g.stroke();
        if (s >= 1) { g.strokeColor = new Color(255, 245, 236, 245); g.lineWidth = 3; g.moveTo(-70, 42); g.lineTo(-10, 10); g.lineTo(24, -18); g.stroke(); }
        if (s >= 2) { g.moveTo(12, 34); g.lineTo(58, -6); g.lineTo(86, -34); g.stroke(); g.moveTo(-8, 8); g.lineTo(-42, -26); g.stroke(); }
        if (s >= 3) { g.strokeColor = new Color(255, 214, 170, 255); g.lineWidth = 5; g.moveTo(-92, 52); g.lineTo(-28, -6); g.lineTo(8, -42); g.lineTo(62, -2); g.stroke(); g.fillColor = new Color(255, 248, 220, 80); g.circle(16, 8, 52); g.fill(); }
        if (s >= 4) { g.fillColor = new Color(255, 224, 96, 120); for (let i = 0; i < 7; i++) g.circle(-90 + i * 30, -10 + (i % 2 === 0 ? 12 : -12), 18); g.fill(); g.fillColor = new Color(255, 245, 210, 255); g.circle(0, 8, 30); g.fill(); }
    }

    private static drawKeyboard(g: Graphics, p: Color[], s: number) {
        g.fillColor = new Color(52, 38, 70, 255); g.roundRect(-160, -26, 320, 78, 16); g.fill();
        g.fillColor = p[0]; g.roundRect(-148, -18, 296, 62, 14); g.fill();
        g.fillColor = new Color(24, 18, 34, 255); for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { const w = c === 8 ? 34 : 24; g.roundRect(-130 + c * 29, -2 + r * 16, w, 10, 3); g.fill(); }
        g.fillColor = p[3]; g.roundRect(-70, 30, 140, 10, 5); g.fill();
        if (s >= 1) { g.strokeColor = new Color(255, 236, 244, 235); g.lineWidth = 3; g.moveTo(-96, 34); g.lineTo(-42, 2); g.lineTo(16, -18); g.stroke(); }
        if (s >= 2) { g.moveTo(-10, 34); g.lineTo(42, 4); g.lineTo(92, -12); g.stroke(); g.fillColor = new Color(255, 170, 210, 70); g.roundRect(-18, -8, 44, 20, 6); g.fill(); }
        if (s >= 3) { g.strokeColor = new Color(255, 210, 235, 255); g.lineWidth = 4; g.moveTo(-126, 24); g.lineTo(-48, -10); g.lineTo(24, -26); g.lineTo(106, -2); g.stroke(); g.fillColor = new Color(255, 240, 255, 90); g.circle(0, 10, 46); g.fill(); }
        if (s >= 4) { g.fillColor = new Color(255, 214, 250, 110); for (let i = 0; i < 8; i++) g.roundRect(-122 + i * 32, -6 + (i % 2 === 0 ? -10 : 10), 20, 10, 3); g.fill(); g.fillColor = new Color(255, 245, 255, 255); g.circle(0, 8, 24); g.fill(); }
    }

    private static drawPrinter(g: Graphics, p: Color[], s: number) {
        g.fillColor = new Color(60, 66, 78, 255); g.roundRect(-144, -42, 288, 126, 18); g.fill();
        g.fillColor = p[0]; g.roundRect(-126, -30, 252, 98, 14); g.fill();
        g.fillColor = new Color(236, 240, 248, 255); g.roundRect(-78, 58, 156, 34, 6); g.fill();
        g.fillColor = p[1]; g.roundRect(-110, -8, 220, 54, 10); g.fill();
        g.fillColor = p[2]; g.roundRect(-84, 6, 168, 18, 6); g.fill();
        g.fillColor = p[3]; g.circle(-82, -10, 8); g.circle(82, -10, 8); g.fill();
        if (s >= 1) { g.strokeColor = new Color(255, 255, 255, 230); g.lineWidth = 3; g.moveTo(-54, 68); g.lineTo(-8, 28); g.lineTo(20, -6); g.stroke(); }
        if (s >= 2) { g.moveTo(12, 68); g.lineTo(54, 26); g.lineTo(92, -4); g.stroke(); g.fillColor = new Color(255, 240, 240, 80); g.roundRect(-18, -2, 44, 22, 6); g.fill(); }
        if (s >= 3) { g.strokeColor = new Color(255, 224, 200, 255); g.lineWidth = 5; g.moveTo(-92, 74); g.lineTo(-12, 12); g.lineTo(46, -22); g.lineTo(102, 10); g.stroke(); g.fillColor = new Color(255, 244, 225, 80); g.circle(8, 12, 46); g.fill(); }
        if (s >= 4) { g.fillColor = new Color(255, 235, 190, 110); for (let i = 0; i < 6; i++) g.roundRect(-92 + i * 32, 54 + (i % 2 === 0 ? 12 : -10), 22, 14, 4); g.fill(); g.fillColor = new Color(255, 250, 236, 255); g.circle(0, 10, 24); g.fill(); }
    }

    private static drawCar(g: Graphics, p: Color[], s: number) {
        g.fillColor = p[0]; g.roundRect(-132, -20, 264, 64, 22); g.fill(); g.moveTo(-92, 44); g.lineTo(-38, 88); g.lineTo(48, 88); g.lineTo(108, 44); g.close(); g.fill();
        g.fillColor = p[1]; g.roundRect(-38, 50, 88, 26, 10); g.fill();
        g.fillColor = new Color(24, 24, 29, 255); g.circle(-72, -28, 22); g.circle(72, -28, 22); g.fill();
        g.fillColor = p[3]; g.roundRect(-108, 0, 38, 12, 5); g.roundRect(70, 0, 38, 12, 5); g.fill();
        if (s >= 1) { g.strokeColor = new Color(255, 236, 216, 230); g.lineWidth = 3; g.moveTo(-58, 78); g.lineTo(-12, 34); g.lineTo(22, 10); g.stroke(); }
        if (s >= 2) { g.moveTo(6, 78); g.lineTo(44, 38); g.lineTo(92, 18); g.stroke(); g.fillColor = new Color(255, 170, 110, 70); g.roundRect(-14, 20, 40, 20, 6); g.fill(); }
        if (s >= 3) { g.strokeColor = new Color(255, 214, 170, 255); g.lineWidth = 5; g.moveTo(-96, 76); g.lineTo(-28, 16); g.lineTo(32, -10); g.lineTo(106, 24); g.stroke(); g.fillColor = new Color(255, 220, 150, 86); g.circle(14, 24, 48); g.fill(); }
        if (s >= 4) { g.fillColor = new Color(255, 228, 146, 116); for (let i = 0; i < 6; i++) g.circle(-90 + i * 34, 28 + (i % 2 === 0 ? -12 : 12), 16); g.fill(); g.fillColor = new Color(255, 245, 210, 255); g.circle(0, 22, 26); g.fill(); }
    }

    private static key(target: string) {
        if (target.includes("电视")) return "tv";
        if (target.includes("键盘")) return "keyboard";
        if (target.includes("打印机")) return "printer";
        return "car";
    }

    private static palette(level: SmashLevelConfig, stage: number) {
        const boost = stage * 12;
        const key = this.key(level.target);
        if (key === "tv") return [new Color(86 + boost, 110, 162, 255), new Color(30, 37, 52, 255), new Color(113, 238 - boost, 255 - boost, 255), new Color(83, 92, 122, 255)];
        if (key === "keyboard") return [new Color(102 + boost, 82, 146, 255), new Color(35, 27, 54, 255), new Color(190, 121, 255 - boost, 255), new Color(145, 122, 192, 255)];
        if (key === "printer") return [new Color(112 + boost, 148, 158, 255), new Color(46, 55, 66, 255), new Color(222, 243 - boost, 255, 255), new Color(240, 240, 248, 255)];
        return [new Color(182 + boost, 70, 78, 255), new Color(70, 18, 22, 255), new Color(255, 174 - boost, 110, 255), new Color(255, 116, 76, 255)];
    }

    private static hex(value: string) {
        const safe = value.replace("#", "");
        return new Color(parseInt(safe.slice(0, 2), 16), parseInt(safe.slice(2, 4), 16), parseInt(safe.slice(4, 6), 16), 255);
    }
}
