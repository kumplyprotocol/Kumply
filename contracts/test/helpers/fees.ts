import { time } from "@nomicfoundation/hardhat-toolbox/network-helpers";

export const FEE_CHANGE_DELAY = 7 * 24 * 60 * 60;

/** Sets the store's verification fee through the two-step schedule: propose, wait 7 days, apply. */
export async function setFee(store: any, admin: any, fee: bigint) {
  await store.connect(admin).proposeVerificationFee(fee);
  await time.increase(FEE_CHANGE_DELAY);
  await store.applyVerificationFee();
}
