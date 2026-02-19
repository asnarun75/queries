import { StaleOrder } from "./queries/stale_order_queries";

export async function sendStaleOrderAlert(orders: StaleOrder[]): Promise<void> {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) {
    throw new Error("SLACK_WEBHOOK_URL environment variable is not set");
  }

  const lines = orders
    .map(
      (o) =>
        `• *${o.customer_name}* (${o.phone ?? "no phone"}) — Order #${o.order_number}, pending ${o.days_pending} day${o.days_pending === 1 ? "" : "s"}`
    )
    .join("\n");

  const payload = {
    text: `:warning: *${orders.length} order${orders.length === 1 ? "" : "s"} pending for more than 3 days*\n${lines}`,
  };

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(
      `Slack webhook request failed: ${response.status} ${await response.text()}`
    );
  }
}
