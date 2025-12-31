import { Reward } from './reward.model';

export interface Redemption {
  redemptionId: string;
  redeemedAt?: string;
  customer?: { customerId: string; name?: string; email?: string };
  reward?: Reward;
}
