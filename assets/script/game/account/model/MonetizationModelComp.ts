import { ecs } from "db://oops-framework/libs/ecs/ECS";

export interface AdRewardResult {
    coins: number;
    tickets: number;
    message: string;
}

@ecs.register('MonetizationModel')
export class MonetizationModelComp extends ecs.Comp {
    private coins = 0;
    private tickets = 0;

    setup(coins: number, tickets: number) {
        this.coins = coins;
        this.tickets = tickets;
    }

    update(coins: number, tickets: number) {
        this.coins = coins;
        this.tickets = tickets;
    }

    applyMockAdReward() {
        this.coins += 15;
        this.tickets += 1;
        return {
            coins: this.coins,
            tickets: this.tickets,
            message: "广告奖励到账：+15 金币，+1 广告券"
        } as AdRewardResult;
    }

    getCoins() {
        return this.coins;
    }

    getTickets() {
        return this.tickets;
    }

    reset() {
        this.coins = 0;
        this.tickets = 0;
    }
}
