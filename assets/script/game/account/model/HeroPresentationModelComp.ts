import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { SmashLevelConfig } from "./AccountModelComp";

export interface HeroPresentationState {
    face: string;
    line: string;
    accent: string;
    motion: "idle" | "swing" | "celebrate" | "rage" | "easter_egg";
}

@ecs.register('HeroPresentationModel')
export class HeroPresentationModelComp extends ecs.Comp {
    private state: HeroPresentationState = this.idle();

    sync(level: SmashLevelConfig, damageStage: number) {
        this.state = this.stageState(level, damageStage);
    }

    onWeaponSwap(weaponName: string) {
        this.state = {
            face: "(•̀ᴗ•́)و",
            line: `换上${weaponName}，继续整活`,
            accent: "#ffd36c",
            motion: "idle"
        };
    }

    onHit(level: SmashLevelConfig, damageStage: number, destroyed: boolean, easterEggReady: boolean) {
        if (destroyed) {
            this.state = {
                face: "(☞ﾟヮﾟ)☞",
                line: easterEggReady ? "拖鞋审判，直接送走！" : `这下${level.target}彻底寄了！`,
                accent: "#ffe166",
                motion: "celebrate"
            };
            return;
        }

        if (easterEggReady) {
            this.state = {
                face: "༼ つ ◕_◕ ༽つ",
                line: "东北拖鞋形态，启动！",
                accent: "#ff9f68",
                motion: "easter_egg"
            };
            return;
        }

        this.state = this.stageState(level, damageStage);
        this.state.motion = damageStage >= 3 ? "rage" : "swing";
    }

    onEggProgress(progress: number) {
        this.state = {
            face: progress >= 3 ? "༼ つ ◕_◕ ༽つ" : "(╬ಠ益ಠ)",
            line: progress >= 3 ? "拖鞋彩蛋已激活！" : `拖鞋线索 ${progress}/3`,
            accent: progress >= 3 ? "#ffe066" : "#ff8f70",
            motion: progress >= 3 ? "easter_egg" : "rage"
        };
    }

    getState() {
        return this.state;
    }

    private stageState(level: SmashLevelConfig, damageStage: number): HeroPresentationState {
        if (damageStage >= 3) {
            return {
                face: "(╬ಠ益ಠ)",
                line: `快碎了！狠狠干${level.target}！`,
                accent: "#ff7a66",
                motion: "rage"
            };
        }
        if (damageStage >= 2) {
            return {
                face: "(ง'̀-'́)ง",
                line: `有感觉了，再来两下！`,
                accent: "#ffa95e",
                motion: "swing"
            };
        }
        return {
            face: level.target.includes("键盘") ? "(¬‿¬)" : "(•̀ᴗ•́)و",
            line: level.target.includes("键盘") ? "龟儿键盘嘴还挺硬" : `今天先拿${level.target}开刀`,
            accent: "#ffd36c",
            motion: "idle"
        };
    }

    private idle(): HeroPresentationState {
        return {
            face: "(•̀ᴗ•́)و",
            line: "准备狠狠干碎一切",
            accent: "#ffd36c",
            motion: "idle"
        };
    }

    reset() {
        this.state = this.idle();
    }
}
