import { Node, tween, Tween, UIOpacity, Vec3 } from "cc";
import { SmashLevelConfig } from "../model/AccountModelComp";

export class DemoViewFxHelper {
    static bump(node: Node | null) {
        if (!node) return;
        node.setScale(new Vec3(0.95, 0.95, 1));
        tween(node).to(0.08, { scale: new Vec3(1, 1, 1) }).start();
    }

    static shakeTarget(target: Node | null, base: Vec3) {
        if (!target) return;
        Tween.stopAllByTarget(target);
        target.setPosition(base);
        tween(target)
            .to(0.03, { position: new Vec3(base.x - 16, base.y + 4, 0) })
            .to(0.03, { position: new Vec3(base.x + 16, base.y - 4, 0) })
            .to(0.03, { position: new Vec3(base.x - 10, base.y + 2, 0) })
            .to(0.03, { position: new Vec3(base.x + 10, base.y - 2, 0) })
            .to(0.04, { position: base.clone() })
            .start();
    }

    static heroRush(hero: Node | null, from: Vec3, peak: Vec3) {
        if (!hero) return;
        Tween.stopAllByTarget(hero);
        hero.setPosition(from);
        tween(hero).to(0.08, { position: peak }).to(0.08, { position: from.clone() }).start();
    }

    static explode(level: SmashLevelConfig, target: Node | null, boomNode: Node | null, shards: Node[]) {
        if (!target || !boomNode) return;
        boomNode.active = true;
        boomNode.setScale(new Vec3(0.4, 0.4, 1));
        const opacity = target.getComponent(UIOpacity)!;

        for (let i = 0; i < shards.length; i++) {
            const shard = shards[i];
            const dx = -120 + i * 48;
            const dy = (i % 2 === 0 ? 1 : -1) * (50 + i * 8);
            shard.active = true;
            shard.setPosition(0, 8, 0);
            shard.setScale(new Vec3(1, 1, 1));
            Tween.stopAllByTarget(shard);
            tween(shard)
                .to(0.18, { position: new Vec3(dx, dy, 0), scale: new Vec3(1.2, 1.2, 1) })
                .to(0.16, { position: new Vec3(dx * 1.25, dy * 1.15, 0), scale: new Vec3(0.2, 0.2, 1) })
                .call(() => { shard.active = false; })
                .start();
        }

        tween(boomNode)
            .to(0.12, { scale: new Vec3(1.2, 1.2, 1) })
            .delay(0.18)
            .call(() => { boomNode.active = false; })
            .start();

        tween(opacity).to(0.08, { opacity: 90 }).to(0.12, { opacity: 255 }).start();
        boomNode.getComponent("Label") && ((boomNode as any).string = level.boss ? "BOOOOM!!" : "爆!!!");
    }
}
