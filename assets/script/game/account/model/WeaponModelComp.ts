import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { SmashToolConfig } from "./AccountModelComp";

@ecs.register('WeaponModel')
export class WeaponModelComp extends ecs.Comp {
    private tools: SmashToolConfig[] = [];
    private unlockedLevel = 1;
    private selectedToolId = "hammer";

    setup(tools: SmashToolConfig[], unlockedLevel: number, selectedToolId: string) {
        this.tools = tools;
        this.unlockedLevel = unlockedLevel;
        this.selectedToolId = selectedToolId;
        this.ensureSelection();
    }

    updateProgress(unlockedLevel: number, selectedToolId: string) {
        this.unlockedLevel = unlockedLevel;
        this.selectedToolId = selectedToolId;
        this.ensureSelection();
    }

    getUnlockedTools() {
        return this.tools.filter(tool => tool.unlockLevel <= this.unlockedLevel);
    }

    getAllTools() {
        return this.tools;
    }

    getSelectedToolId() {
        return this.selectedToolId;
    }

    getCurrentTool() {
        return this.getTool(this.selectedToolId);
    }

    getTool(toolId: string) {
        return this.tools.find(tool => tool.id === toolId) || this.tools[0];
    }

    getNextUnlockTool() {
        return this.tools.find(tool => tool.unlockLevel > this.unlockedLevel) || null;
    }

    cycleTool() {
        const unlocked = this.getUnlockedTools();
        const current = unlocked.findIndex(item => item.id === this.selectedToolId);
        const next = unlocked[(current + 1) % unlocked.length] || unlocked[0];
        this.selectedToolId = next.id;
        return this.selectedToolId;
    }

    selectTool(toolId: string) {
        const target = this.getTool(toolId);
        if (target.unlockLevel <= this.unlockedLevel) {
            this.selectedToolId = target.id;
        }
        this.ensureSelection();
    }

    private ensureSelection() {
        const currentTool = this.getTool(this.selectedToolId);
        if (!currentTool || currentTool.unlockLevel > this.unlockedLevel) {
            const unlocked = this.getUnlockedTools();
            this.selectedToolId = unlocked[unlocked.length - 1].id;
        }
    }

    reset() {
        this.tools = [];
        this.unlockedLevel = 1;
        this.selectedToolId = "hammer";
    }
}
