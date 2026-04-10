import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { SmashLevelConfig } from "./AccountModelComp";

export interface EasterEggState {
    progress: number;
    ready: boolean;
    rewardText: string;
}

@ecs.register('EasterEggModel')
export class EasterEggModelComp extends ecs.Comp {
    private progress = 0;
    private ready = false;

    sync(level: SmashLevelConfig) {
        if (!level.target.includes("电视")) {
            this.progress = 0;
            this.ready = false;
        }
    }

    tapHiddenZone(level: SmashLevelConfig) {
        if (!level.target.includes("电视") || this.ready) {
            return this.state();
        }

        this.progress += 1;
        if (this.progress >= 3) {
            this.ready = true;
        }
        return this.state();
    }

    isReady() {
        return this.ready;
    }

    getProgress() {
        return this.progress;
    }

    consumeReady() {
        const value = this.ready;
        this.ready = false;
        this.progress = 0;
        return value;
    }

    private state(): EasterEggState {
        return {
            progress: this.progress,
            ready: this.ready,
            rewardText: this.ready ? "妈妈的拖鞋已降临" : `拖鞋线索 ${this.progress}/3`
        };
    }

    reset() {
        this.progress = 0;
        this.ready = false;
    }
}
