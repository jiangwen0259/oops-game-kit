import { Color, Graphics, Label, Layers, Node, UITransform, UIOpacity } from "cc";
import { SmashToolConfig } from "../model/AccountModelComp";

export type DemoBtnKey = "prev" | "next" | "smash" | "ad" | "reset";
export interface DemoWeaponCardRefs { id: string; node: Node; graphics: Graphics; tip: Label; }
export interface DemoLayoutRefs {
    labels: Map<string, Label>;
    buttons: Map<DemoBtnKey, Node>;
    weaponCards: DemoWeaponCardRefs[];
    shards: Node[];
    bg: Graphics;
    targetNode: Node;
    targetGraphics: Graphics;
    heroNode: Node;
    heroGraphics: Graphics;
}

export class DemoViewLayoutHelper {
    static build(root: Node, tools: SmashToolConfig[], tr: (key: string) => string): DemoLayoutRefs {
        root.removeAllChildren();
        this.box(root, 1200, 720);

        const labels = new Map<string, Label>();
        const buttons = new Map<DemoBtnKey, Node>();
        const weaponCards: DemoWeaponCardRefs[] = [];
        const shards: Node[] = [];

        const bg = this.node(root, "bg", 0, 0, 1200, 720).addComponent(Graphics);
        this.label(labels, "coins", root, -470, 312, 300, 34, 18, new Color(255, 219, 134, 255));
        this.label(labels, "tickets", root, -160, 312, 220, 34, 18, new Color(128, 235, 197, 255));
        this.label(labels, "progress", root, 260, 312, 400, 34, 18, new Color(96, 110, 162, 255));
        this.label(labels, "title", root, 0, 258, 900, 58, 54, new Color(255, 239, 202, 255));
        this.label(labels, "sub", root, 0, 218, 900, 28, 24, new Color(255, 157, 119, 255));
        this.label(labels, "badge", root, 0, 176, 720, 34, 28, new Color(135, 231, 255, 255));

        const targetNode = this.node(root, "target", 40, 26, 520, 320);
        targetNode.addComponent(UIOpacity).opacity = 255;
        const targetGraphics = targetNode.addComponent(Graphics);
        this.label(labels, "target", targetNode, 0, 126, 500, 34, 28, new Color(255, 240, 217, 255));
        this.label(labels, "state", targetNode, 0, -106, 480, 30, 24, new Color(255, 214, 170, 255));
        this.label(labels, "boom", targetNode, 0, 8, 520, 100, 80, new Color(255, 224, 96, 255)).node.active = false;
        this.label(labels, "hp", targetNode, 0, -136, 500, 28, 24, new Color(244, 248, 255, 255));

        const heroNode = this.node(root, "hero", -360, -10, 220, 250);
        const heroGraphics = heroNode.addComponent(Graphics);
        this.label(labels, "hero-face", heroNode, 0, 42, 160, 58, 32, new Color(255, 245, 232, 255));
        this.label(labels, "hero-line", heroNode, 0, -92, 220, 42, 20, new Color(255, 206, 138, 255));

        for (let i = 0; i < 6; i++) {
            const shard = this.node(targetNode, `shard-${i}`, 0, 8, 26, 14);
            const g = shard.addComponent(Graphics);
            g.fillColor = new Color(255, 235, 180, 255);
            g.moveTo(-10, -4); g.lineTo(0, 8); g.lineTo(12, -2); g.lineTo(-3, -8); g.close(); g.fill();
            shard.active = false;
            shards.push(shard);
        }

        this.label(labels, "meta", root, 0, -156, 920, 92, 24, new Color(229, 233, 245, 255));
        this.label(labels, "status", root, 0, -218, 900, 34, 25, new Color(255, 130, 87, 255));

        for (let i = 0; i < tools.length; i++) {
            const tool = tools[i];
            const node = this.node(root, tool.id, -420 + i * 168, -300, 150, 84);
            const graphics = node.addComponent(Graphics);
            this.label(labels, `i-${tool.id}`, node, 0, 15, 120, 22, 20, new Color(255, 242, 220, 255)).string = this.short(tool.id);
            this.label(labels, `n-${tool.id}`, node, 0, -7, 120, 22, 18, new Color(244, 246, 255, 255)).string = tool.name;
            const tip = this.label(labels, `t-${tool.id}`, node, 0, -28, 132, 18, 14, new Color(170, 176, 193, 255));
            weaponCards.push({ id: tool.id, node, graphics, tip });
        }

        this.button(labels, buttons, root, "prev", -500, -18, 100, 50, tr("smash_btn_prev"), new Color(83, 97, 141, 255));
        this.button(labels, buttons, root, "next", 500, -18, 100, 50, tr("smash_btn_next"), new Color(83, 97, 141, 255));
        this.button(labels, buttons, root, "smash", 0, -74, 260, 70, tr("smash_btn_smash"), new Color(255, 102, 76, 255));
        this.button(labels, buttons, root, "ad", -350, -74, 220, 56, tr("smash_btn_ad"), new Color(255, 188, 87, 255));
        this.button(labels, buttons, root, "reset", 350, -74, 180, 56, tr("smash_btn_reset"), new Color(110, 92, 146, 255));

        return { labels, buttons, weaponCards, shards, bg, targetNode, targetGraphics, heroNode, heroGraphics };
    }

    private static button(labels: Map<string, Label>, buttons: Map<DemoBtnKey, Node>, root: Node, key: DemoBtnKey, x: number, y: number, w: number, h: number, text: string, color: Color) {
        const node = this.node(root, `b-${key}`, x, y, w, h);
        const g = node.addComponent(Graphics);
        g.fillColor = color;
        g.roundRect(-w / 2, -h / 2, w, h, 18);
        g.fill();
        this.label(labels, `bt-${key}`, node, 0, 0, w - 20, h - 8, key === "smash" ? 28 : 22, new Color(24, 19, 16, 255)).string = text;
        buttons.set(key, node);
    }

    private static label(labels: Map<string, Label>, key: string, parent: Node, x: number, y: number, w: number, h: number, size: number, color: Color) {
        const node = this.node(parent, key, x, y, w, h);
        const label = node.addComponent(Label);
        label.fontSize = size;
        label.lineHeight = Math.round(size * 1.35);
        label.color = color;
        label.isBold = true;
        label.overflow = Label.Overflow.SHRINK;
        label.horizontalAlign = Label.HorizontalAlign.CENTER;
        label.verticalAlign = Label.VerticalAlign.CENTER;
        labels.set(key, label);
        return label;
    }

    private static node(parent: Node, name: string, x: number, y: number, w: number, h: number) {
        const node = new Node(name);
        node.layer = Layers.Enum.UI_2D;
        parent.addChild(node);
        node.setPosition(x, y, 0);
        this.box(node, w, h);
        return node;
    }

    private static box(node: Node, w: number, h: number) {
        const t = node.getComponent(UITransform) || node.addComponent(UITransform);
        t.setContentSize(w, h);
        return t;
    }

    private static short(id: string) {
        return id === "hammer" ? "锤" : id === "bat" ? "棍" : id === "chainsaw" ? "锯" : id === "tnt" ? "炸" : id === "rocket" ? "炮" : "激";
    }
}
