import { open } from "sqlite";
import sqlite3 from "sqlite3";

import { createSchema } from "./schema";
import { getStaleOrders } from "./queries/stale_order_queries";
import { sendStaleOrderAlert } from "./slack";

async function main() {
  const db = await open({
    filename: "ecommerce.db",
    driver: sqlite3.Database,
  });

  await createSchema(db);

  const staleOrders = await getStaleOrders(db);
  if (staleOrders.length > 0) {
    await sendStaleOrderAlert(staleOrders);
    console.log(`Sent alert for ${staleOrders.length} stale order(s).`);
  } else {
    console.log("No stale orders found.");
  }
}

main();
