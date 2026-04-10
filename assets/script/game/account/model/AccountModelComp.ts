

/*
 * @Author: dgflash
 * @Date: 2021-11-12 10:02:31
 * @LastEditors: dgflash
 * @LastEditTime: 2026-04-10 00:00:00
 */
import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { BattleModelComp } from "./BattleModelComp";
import { LevelModelComp } from "./LevelModelComp";
import { MonetizationModelComp } from "./MonetizationModelComp";
import { WeaponModelComp } from "./WeaponModelComp";

export interface SmashToolConfig {
    id: string;
    name: string;
    damage: number;
    unlockLevel: number;
}

export interface SmashLevelConfig {
    id: number;
    stage: "新手期" | "成长期" | "高潮期";
    title: string;
    target: string;
    maxHp: number;
    rewardCoins: number;
    unlockToolId?: string;
    boss?: boolean;
}

export interface SmashProgress {
    unlockedLevel: number;
    selectedLevel: number;
    selectedToolId: string;
    coins: number;
    adTickets: number;
    clearedLevels: number[];
}

/** 
 * 游戏账号数据 
 */
@ecs.register('AccountModel')
export class AccountModelComp extends ecs.Comp {
    static readonly STORAGE_KEY = "smash-king-save";

    /** 账号名 */
    AccountName: string = null!;

    readonly tools: SmashToolConfig[] = [
        { id: "hammer", name: "锤子", damage: 18, unlockLevel: 1 },
        { id: "bat", name: "棒球棍", damage: 24, unlockLevel: 3 },
        { id: "chainsaw", name: "电锯", damage: 36, unlockLevel: 7 },
        { id: "tnt", name: "炸药", damage: 52, unlockLevel: 10 },
        { id: "rocket", name: "火箭筒", damage: 78, unlockLevel: 15 },
        { id: "laser", name: "激光", damage: 110, unlockLevel: 19 }
    ];

    readonly levels: SmashLevelConfig[] = [
        { id: 1, stage: "新手期", title: "摸鱼反击战", target: "旧电视", maxHp: 70, rewardCoins: 30 },
        { id: 2, stage: "新手期", title: "工位清理计划", target: "旧键盘", maxHp: 80, rewardCoins: 35 },
        { id: 3, stage: "新手期", title: "深夜emo粉碎", target: "玻璃瓶堆", maxHp: 95, rewardCoins: 40, unlockToolId: "bat" },
        { id: 4, stage: "新手期", title: "会议室突围", target: "投影仪", maxHp: 110, rewardCoins: 45 },
        { id: 5, stage: "新手期", title: "下班前最后一击", target: "工位风扇", maxHp: 125, rewardCoins: 50 },
        { id: 6, stage: "成长期", title: "办公室暴走", target: "老打印机", maxHp: 150, rewardCoins: 60 },
        { id: 7, stage: "成长期", title: "项目延期之怒", target: "旧电脑主机", maxHp: 175, rewardCoins: 70, unlockToolId: "chainsaw" },
        { id: 8, stage: "成长期", title: "甲方退稿现场", target: "办公椅塔", maxHp: 190, rewardCoins: 75 },
        { id: 9, stage: "成长期", title: "KPI 反噬", target: "文件柜", maxHp: 215, rewardCoins: 85 },
        { id: 10, stage: "成长期", title: "周报焚毁式", target: "加班咖啡机", maxHp: 240, rewardCoins: 95, unlockToolId: "tnt" },
        { id: 11, stage: "成长期", title: "深夜工位拆迁", target: "双屏电脑", maxHp: 260, rewardCoins: 100 },
        { id: 12, stage: "成长期", title: "老板语音回放", target: "老板音箱", maxHp: 285, rewardCoins: 110 },
        { id: 13, stage: "高潮期", title: "情绪火力全开", target: "自动售货机", maxHp: 320, rewardCoins: 120 },
        { id: 14, stage: "高潮期", title: "通勤大爆发", target: "共享单车堆", maxHp: 345, rewardCoins: 130 },
        { id: 15, stage: "高潮期", title: "午休觉醒", target: "报废汽车", maxHp: 380, rewardCoins: 140, unlockToolId: "rocket" },
        { id: 16, stage: "高潮期", title: "年度总结终结", target: "工业切割机", maxHp: 420, rewardCoins: 155 },
        { id: 17, stage: "高潮期", title: "职场修罗场", target: "机械臂", maxHp: 460, rewardCoins: 170 },
        { id: 18, stage: "高潮期", title: "地表最强发泄", target: "装甲推土机", maxHp: 500, rewardCoins: 185 },
        { id: 19, stage: "高潮期", title: "魔性实验室", target: "高压反应炉", maxHp: 540, rewardCoins: 200, unlockToolId: "laser" },
        { id: 20, stage: "高潮期", title: "最终老板机", target: "Boss 级毁灭机器", maxHp: 620, rewardCoins: 260, boss: true }
    ];

    progress: SmashProgress = this.defaultProgress();

    get currentLevel(): SmashLevelConfig {
        return this.getLevel(this.progress.selectedLevel);
    }

    get currentTool(): SmashToolConfig {
        return this.getTool(this.progress.selectedToolId);
    }

    get unlockedTools(): SmashToolConfig[] {
        return this.tools.filter(tool => tool.unlockLevel <= this.progress.unlockedLevel);
    }

    initializeGame() {
        this.loadProgress();
        this.ensureSelection();
    }

    bindModules(levelModel: LevelModelComp, weaponModel: WeaponModelComp, battleModel: BattleModelComp, monetizationModel: MonetizationModelComp, resetBattle = false) {
        levelModel.setup(this.levels, this.progress.unlockedLevel, this.progress.selectedLevel);
        weaponModel.setup(this.tools, this.progress.unlockedLevel, this.progress.selectedToolId);
        battleModel.setup(levelModel.getCurrentLevel(), resetBattle);
        monetizationModel.setup(this.progress.coins, this.progress.adTickets);
    }

    getLevel(levelId: number) {
        return this.levels.find(level => level.id === levelId) || this.levels[0];
    }

    getTool(toolId: string) {
        return this.tools.find(tool => tool.id === toolId) || this.tools[0];
    }

    selectLevel(levelId: number) {
        const target = Math.max(1, Math.min(levelId, this.progress.unlockedLevel));
        this.progress.selectedLevel = target;
        this.saveProgress();
    }

    selectTool(toolId: string) {
        const tool = this.getTool(toolId);
        if (tool.unlockLevel <= this.progress.unlockedLevel) {
            this.progress.selectedToolId = tool.id;
            this.saveProgress();
        }
    }

    watchAdReward() {
        this.progress.adTickets += 1;
        this.progress.coins += 15;
        this.saveProgress();
    }

    clearCurrentLevel() {
        const level = this.currentLevel;
        if (!this.progress.clearedLevels.includes(level.id)) {
            this.progress.clearedLevels.push(level.id);
        }
        this.progress.coins += level.rewardCoins;

        if (level.id < this.levels.length) {
            this.progress.unlockedLevel = Math.max(this.progress.unlockedLevel, level.id + 1);
            this.progress.selectedLevel = Math.min(this.progress.unlockedLevel, level.id + 1);
        }

        if (level.unlockToolId) {
            this.progress.selectedToolId = level.unlockToolId;
        }

        this.ensureSelection();
        this.saveProgress();
    }

    private ensureSelection() {
        this.progress.unlockedLevel = Math.max(1, Math.min(this.progress.unlockedLevel, this.levels.length));
        this.progress.selectedLevel = Math.max(1, Math.min(this.progress.selectedLevel, this.progress.unlockedLevel));

        const currentTool = this.getTool(this.progress.selectedToolId);
        if (currentTool.unlockLevel > this.progress.unlockedLevel) {
            this.progress.selectedToolId = this.unlockedTools[this.unlockedTools.length - 1].id;
        }
    }

    private loadProgress() {
        const cache = localStorage.getItem(AccountModelComp.STORAGE_KEY);
        if (!cache) {
            this.progress = this.defaultProgress();
            return;
        }

        try {
            const data = JSON.parse(cache) as Partial<SmashProgress>;
            this.progress = {
                ...this.defaultProgress(),
                ...data,
                clearedLevels: Array.isArray(data.clearedLevels) ? data.clearedLevels : []
            };
        }
        catch {
            this.progress = this.defaultProgress();
        }
    }

    saveProgress() {
        localStorage.setItem(AccountModelComp.STORAGE_KEY, JSON.stringify(this.progress));
    }

    private defaultProgress(): SmashProgress {
        return {
            unlockedLevel: 1,
            selectedLevel: 1,
            selectedToolId: "hammer",
            coins: 0,
            adTickets: 0,
            clearedLevels: []
        };
    }

    reset() {
        this.AccountName = null!;
        this.progress = this.defaultProgress();
    }
}
