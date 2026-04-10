import { _decorator, Color, Node, UITransform, Vec3 } from "cc";
import { gui } from "db://oops-framework/core/gui/Gui";
import { LayerType } from "db://oops-framework/core/gui/layer/LayerEnum";
import { oops } from "db://oops-framework/core/Oops";
import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CCView } from "db://oops-framework/module/common/CCView";
import { Account } from "../Account";
import { DemoViewFxHelper } from "./DemoViewFxHelper";
import { DemoViewLayoutHelper } from "./DemoViewLayoutHelper";
import { DemoViewRenderHelper } from "./DemoViewRenderHelper";

const { ccclass } = _decorator;
type Btn = "prev" | "next" | "smash" | "ad" | "reset";

@ccclass("DemoViewComp")
@ecs.register("DemoView", false)
@gui.register("DemoView", { layer: LayerType.UI, prefab: "gui/demo/demo" })
export class DemoViewComp extends CCView<Account> {
    private refs: any = null;

    start() {
        this.refs = DemoViewLayoutHelper.build(this.node, this.model.AccountModel.tools, this.tr.bind(this));
        this.sync(true);
        this.node.off(Node.EventType.TOUCH_END, this.tap, this);
        this.node.on(Node.EventType.TOUCH_END, this.tap, this);
    }

    protected onDestroy() {
        this.node.off(Node.EventType.TOUCH_END, this.tap, this);
    }

    private tap(event: any) {
        if (!this.refs) return;
        const point = event.getUILocation();

        for (const [key, node] of this.refs.buttons) {
            if (this.hit(node, point)) return this.btn(key as Btn);
        }
        for (const card of this.refs.weaponCards) {
            if (this.hit(card.node, point)) return this.weapon(card.id);
        }
        if (!this.hit(this.refs.targetNode, point)) return;
        if (this.hiddenEgg(point)) return;
        this.btn("smash");
    }

    private hiddenEgg(point: any) {
        const level = this.model.LevelModel.getCurrentLevel();
        if (!level.target.includes("电视")) return false;
        const box = this.refs.targetNode.getComponent(UITransform)!.getBoundingBoxToWorld();
        const x = point.x - box.x;
        const y = point.y - box.y;
        if (x >= 116 || y <= box.height - 110) return false;
        const egg = this.model.EasterEggModel.tapHiddenZone(level);
        if (!egg.progress) return false;
        this.model.HeroPresentationModel.onEggProgress(egg.progress);
        DemoViewFxHelper.bump(this.refs.targetNode);
        this.render();
        this.set("status", egg.rewardText);
        return true;
    }

    private btn(key: Btn) {
        DemoViewFxHelper.bump(this.refs.buttons.get(key) || null);
        if (key === "prev") {
            this.model.LevelModel.selectPrev();
            this.model.AccountModel.selectLevel(this.model.LevelModel.getSelectedLevel());
            return this.sync();
        }
        if (key === "next") {
            this.model.LevelModel.selectNext();
            this.model.AccountModel.selectLevel(this.model.LevelModel.getSelectedLevel());
            return this.sync();
        }
        if (key === "ad") {
            this.model.AccountModel.watchAdReward();
            this.sync(false);
            return this.set("status", this.tr("smash_ad_reward"));
        }
        if (key === "reset") {
            localStorage.removeItem("smash-king-save");
            this.model.AccountModel.initializeGame();
            return this.sync(true);
        }

        const level = this.model.LevelModel.getCurrentLevel();
        const eggReady = this.model.EasterEggModel.isReady();
        if (eggReady) {
            DemoViewFxHelper.heroRush(this.refs.heroNode, new Vec3(-360, -10, 0), new Vec3(-320, 4, 0));
        }
        const result = this.model.BattleModel.hit(level, this.model.WeaponModel.getCurrentTool());
        this.model.HeroPresentationModel.onHit(level, result.damageStage, result.destroyed, eggReady);
        DemoViewFxHelper.shakeTarget(this.refs.targetNode, new Vec3(40, 26, 0));

        if (result.destroyed) {
            if (eggReady) this.model.EasterEggModel.consumeReady();
            const boom = this.refs.labels.get("boom");
            if (boom) boom.string = level.boss ? "BOOOOM!!" : "爆!!!";
            DemoViewFxHelper.explode(level, this.refs.targetNode, boom?.node || null, this.refs.shards);
            this.model.AccountModel.clearCurrentLevel();
            this.sync();
            return this.set("status", this.tr("smash_status_clear"));
        }

        this.render();
        this.set("status", this.tr("smash_status_smashing"));
    }

    private weapon(id: string) {
        const tool = this.model.WeaponModel.getTool(id);
        if (tool.unlockLevel > this.model.LevelModel.getUnlockedLevel()) {
            return this.set("status", `${tool.name} 将在第 ${tool.unlockLevel} 关解锁`);
        }
        DemoViewFxHelper.bump(this.refs.weaponCards.find((item: any) => item.id === id)?.node || null);
        this.model.AccountModel.selectTool(id);
        this.model.HeroPresentationModel.onWeaponSwap(tool.name);
        this.sync(false);
    }

    private sync(resetBattle = false) {
        this.model.syncModules(resetBattle);
        this.render();
        this.set("status", this.tr("smash_status_ready"));
    }

    private render() {
        const level = this.model.LevelModel.getCurrentLevel();
        const account = this.model.AccountModel;
        const battle = this.model.BattleModel;
        const weapon = this.model.WeaponModel.getCurrentTool();
        const next = this.model.WeaponModel.getNextUnlockTool();
        const hero = this.model.HeroPresentationModel.getState();
        const hpRatio = battle.getHp() / battle.getMaxHp();
        const stage = battle.getDamageStage();

        this.set("title", this.tr("smash_title"));
        this.set("sub", this.tr("smash_tagline"));
        this.set("coins", `金币 ${account.progress.coins}`);
        this.set("tickets", `广告券 ${account.progress.adTickets}`);
        this.set("progress", `进度 ${this.bar(account.progress.unlockedLevel / account.levels.length, 18, "■", "□")} ${account.progress.unlockedLevel}/20`);
        this.set("badge", `关卡 ${level.id}/20 · ${level.stage}`);
        this.set("target", `${level.title}｜${level.target}`);
        this.set("state", this.stage(stage));
        this.set("hp", `HP ${battle.getHp()}/${battle.getMaxHp()}  ${this.bar(hpRatio, 18)}`);
        this.set("meta", `武器：${weapon.name}  伤害：${weapon.damage}\n奖励：${level.rewardCoins} 金币  连击：${battle.getHitCount()}\n下一解锁：${next ? `${next.name}/第${next.unlockLevel}关` : "全部解锁"}`);
        this.set("hero-face", hero.face);
        this.set("hero-line", hero.line);

        const line = this.refs.labels.get("hero-line");
        if (line) line.color = this.hex(hero.accent);

        DemoViewRenderHelper.drawBackground(this.refs.bg, level, hpRatio);
        DemoViewRenderHelper.drawTarget(this.refs.targetGraphics, level, stage);
        DemoViewRenderHelper.drawHero(this.refs.heroGraphics, hero);
        DemoViewRenderHelper.drawWeaponCards(this.refs.weaponCards, this.model.AccountModel.tools, this.model.LevelModel.getUnlockedLevel(), this.model.WeaponModel.getSelectedToolId());

        const prev = this.refs.buttons.get("prev");
        const nextBtn = this.refs.buttons.get("next");
        if (prev) prev.active = this.model.LevelModel.hasPrev();
        if (nextBtn) nextBtn.active = this.model.LevelModel.hasNext();
    }

    private hit(node: Node, point: any) {
        return node.getComponent(UITransform)!.getBoundingBoxToWorld().contains(point);
    }

    private set(key: string, value: string) {
        const label = this.refs?.labels.get(key);
        if (label) label.string = value;
    }

    private stage(value: number) {
        return value === 0 ? "完整状态" : value === 1 ? "轻裂状态" : value === 2 ? "重裂状态" : value === 3 ? "濒临爆碎" : "爆碎状态";
    }

    private hex(value: string) {
        const safe = value.replace("#", "");
        return new Color(parseInt(safe.slice(0, 2), 16), parseInt(safe.slice(2, 4), 16), parseInt(safe.slice(4, 6), 16), 255);
    }

    private bar(value: number, len: number, full = "█", empty = "░") {
        const count = Math.max(0, Math.min(len, Math.round(value * len)));
        return full.repeat(count) + empty.repeat(len - count);
    }

    private tr(key: string) {
        return oops.language.getLangByID(key) || key;
    }

    reset() {
        this.node.destroy();
    }
}
