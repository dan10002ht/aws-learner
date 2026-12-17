import type { DomainEvent, Subscription } from "../domain/subscription.ts";
import type { Deliver, Notify, SubscriptionRepository } from "./ports.ts";

function subject(event: DomainEvent) {
  switch (event.type) {
    case "SubscriptionCreated": return "Đã đặt định kỳ";
    case "SubscriptionPaused": return "Đã tạm dừng";
    case "SubscriptionResumed": return "Đã tiếp tục";
    case "CycleSkipped": return "Đã bỏ qua kỳ " + event.number;
    case "CyclePaid": return "Đã thu tiền kỳ " + event.number;
    case "PaymentDeclined": return "Thu tiền không thành công";
    case "SubscriptionCancelled": return event.reason === "failures" ? "Đã huỷ vì không thu được tiền" : "Đã huỷ";
  }
}

export function afterCommit(deliver: Deliver, notify: Notify) {
  return async (id: string, email: string, event: DomainEvent) => {
    if (event.type === "CyclePaid") await deliver(id, event.number);
    await notify(email, subject(event));
  };
}

export type Publish = ReturnType<typeof afterCommit>;

export async function saveAndPublish(repo: SubscriptionRepository, publish: Publish, sub: Subscription, event: DomainEvent) {
  repo.save(sub);
  await publish(sub.id, sub.email, event);
}
