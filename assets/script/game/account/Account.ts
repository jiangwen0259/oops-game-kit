/*
 * @Author: dgflash
 * @Date: 2021-11-11 17:45:23
 * @LastEditors: dgflash
 * @LastEditTime: 2026-04-10 00:00:00
 */
import { ecs } from "db://oops-framework/libs/ecs/ECS";
import { CCEntity } from "db://oops-framework/module/common/CCEntity";
import { AccountModelComp } from "./model/AccountModelComp";
import { BattleModelComp } from "./model/BattleModelComp";
import { EasterEggModelComp } from "./model/EasterEggModelComp";
import { HeroPresentationModelComp } from "./model/HeroPresentationModelComp";
import { LevelModelComp } from "./model/LevelModelComp";
import { MonetizationModelComp } from "./model/MonetizationModelComp";
import { WeaponModelComp } from "./model/WeaponModelComp";

/** 账号模块 */
@ecs.register('Account')
export class Account extends CCEntity {
    AccountModel!: AccountModelComp;
    LevelModel!: LevelModelComp;
    WeaponModel!: WeaponModelComp;
    BattleModel!: BattleModelComp;
    MonetizationModel!: MonetizationModelComp;
    HeroPresentationModel!: HeroPresentationModelComp;
    EasterEggModel!: EasterEggModelComp;

    protected init() {
        this.addComponents<ecs.Comp>(
            AccountModelComp,
            LevelModelComp,
            WeaponModelComp,
            BattleModelComp,
            MonetizationModelComp,
            HeroPresentationModelComp,
            EasterEggModelComp
        );

        this.AccountModel.initializeGame();
        this.syncModules(true);
    }

    syncModules(resetBattle = false) {
        const progress = this.AccountModel.progress;
        this.LevelModel.setup(this.AccountModel.levels, progress.unlockedLevel, progress.selectedLevel);
        this.WeaponModel.setup(this.AccountModel.tools, progress.unlockedLevel, progress.selectedToolId);
        this.BattleModel.setup(this.LevelModel.getCurrentLevel(), resetBattle);
        this.MonetizationModel.setup(progress.coins, progress.adTickets);
        this.HeroPresentationModel.sync(this.LevelModel.getCurrentLevel(), this.BattleModel.getDamageStage());
        this.EasterEggModel.sync(this.LevelModel.getCurrentLevel());
    }
}
