import { Database } from "sqlite";

export interface StaleOrder {
  id: number;
  order_number: string;
  customer_name: string;
  phone: string | null;
  created_at: string;
  days_pending: number;
}

export async function getStaleOrders(
  db: Database,
  days: number = 3
): Promise<StaleOrder[]> {
  return db.all<StaleOrder[]>(
    `
    SELECT
      o.id,
      o.order_number,
      c.first_name || ' ' || c.last_name AS customer_name,
      c.phone,
      o.created_at,
      CAST(julianday('now') - julianday(o.created_at) AS INTEGER) AS days_pending
    FROM orders o
    JOIN customers c ON c.id = o.customer_id
    WHERE o.status = 'pending'
      AND julianday('now') - julianday(o.created_at) > ?
    ORDER BY o.created_at ASC
    `,
    [days]
  );
}
