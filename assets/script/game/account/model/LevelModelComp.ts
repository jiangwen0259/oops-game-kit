import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { SmashLevelConfig } from "./AccountModelComp";

@ecs.register('LevelModel')
export class LevelModelComp extends ecs.Comp {
    private levels: SmashLevelConfig[] = [];
    private unlockedLevel = 1;
    private selectedLevel = 1;

    setup(levels: SmashLevelConfig[], unlockedLevel: number, selectedLevel: number) {
        this.levels = levels;
        this.unlockedLevel = unlockedLevel;
        this.selectedLevel = selectedLevel;
        this.clampSelection();
    }

    updateProgress(unlockedLevel: number, selectedLevel: number) {
        this.unlockedLevel = unlockedLevel;
        this.selectedLevel = selectedLevel;
        this.clampSelection();
    }

    getCurrentLevel() {
        return this.getLevel(this.selectedLevel);
    }

    getLevel(levelId: number) {
        return this.levels.find(level => level.id === levelId) || this.levels[0];
    }

    getAllLevels() {
        return this.levels;
    }

    getUnlockedLevel() {
        return this.unlockedLevel;
    }

    getSelectedLevel() {
        return this.selectedLevel;
    }

    hasPrev() {
        return this.selectedLevel > 1;
    }

    hasNext() {
        return this.selectedLevel < this.unlockedLevel;
    }

    selectPrev() {
        this.selectLevel(this.selectedLevel - 1);
        return this.selectedLevel;
    }

    selectNext() {
        this.selectLevel(this.selectedLevel + 1);
        return this.selectedLevel;
    }

    selectLevel(levelId: number) {
        this.selectedLevel = Math.max(1, Math.min(levelId, this.unlockedLevel));
    }

    private clampSelection() {
        const maxLevel = this.levels.length || 1;
        this.unlockedLevel = Math.max(1, Math.min(this.unlockedLevel, maxLevel));
        this.selectedLevel = Math.max(1, Math.min(this.selectedLevel, this.unlockedLevel));
    }

    reset() {
        this.levels = [];
        this.unlockedLevel = 1;
        this.selectedLevel = 1;
    }
}
