import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { SmashLevelConfig, SmashToolConfig } from "./AccountModelComp";

export interface SmashHitResult {
    hp: number;
    maxHp: number;
    damage: number;
    hitCount: number;
    destroyed: boolean;
    damageStage: number;
}

@ecs.register('BattleModel')
export class BattleModelComp extends ecs.Comp {
    private hp = 0;
    private maxHp = 0;
    private hitCount = 0;
    private stage = 0;

    setup(level: SmashLevelConfig, resetHits = true) {
        this.maxHp = level.maxHp;
        this.hp = level.maxHp;
        this.stage = 0;
        if (resetHits) {
            this.hitCount = 0;
        }
    }

    hit(level: SmashLevelConfig, tool: SmashToolConfig): SmashHitResult {
        const rageBonus = (this.hitCount % 5) * 3;
        const damage = tool.damage + rageBonus;
        this.hp = Math.max(0, this.hp - damage);
        this.hitCount += 1;
        this.stage = this.calcStage(level.maxHp, this.hp);

        return {
            hp: this.hp,
            maxHp: this.maxHp,
            damage,
            hitCount: this.hitCount,
            destroyed: this.hp <= 0,
            damageStage: this.stage
        };
    }

    getHp() {
        return this.hp;
    }

    getMaxHp() {
        return this.maxHp;
    }

    getHitCount() {
        return this.hitCount;
    }

    getDamageStage() {
        return this.stage;
    }

    getBrokenValue() {
        return this.maxHp - this.hp;
    }

    private calcStage(maxHp: number, hp: number) {
        const ratio = hp / maxHp;
        if (ratio <= 0) return 4;
        if (ratio <= 0.2) return 3;
        if (ratio <= 0.45) return 2;
        if (ratio <= 0.7) return 1;
        return 0;
    }

    reset() {
        this.hp = 0;
        this.maxHp = 0;
        this.hitCount = 0;
        this.stage = 0;
    }
}
