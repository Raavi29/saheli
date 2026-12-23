// The money and score rules, in one place. All amounts are rupees.
const RULES = {
  DELIVERY_FEE: 20, // the customer pays this for each shop's order
  DELIVERY_PAY: 25, // a Saheli earns this for each delivery
  REFERRAL_PAY: 15, // a Saheli earns this when an order from her link is delivered
  SHOP_COMMISSION: 0.06, // share of a delivered order that the shop pays Saheli
  TASK_FEE: 0.08, // added to a factory's bill on top of the worker's pay
  SUBSCRIPTION: 299, // a shop's monthly plan
};

const POINTS = { task: 3, order: 2, delivery: 1 };

/** Turns what a Saheli has finished into a score out of 100 and a badge. */
function scoreOf({ tasks_done, orders_gen, deliveries }) {
  const parts = {
    tasks: tasks_done * POINTS.task,
    orders: orders_gen * POINTS.order,
    deliveries: deliveries * POINTS.delivery,
  };
  const score = Math.min(100, parts.tasks + parts.orders + parts.deliveries);
  const badge = score >= 75 ? 'Gold' : score >= 45 ? 'Silver' : 'Bronze';
  const next = badge === 'Bronze' ? { badge: 'Silver', needs: 45 - score }
    : badge === 'Silver' ? { badge: 'Gold', needs: 75 - score } : null;
  return { score, badge, parts, next };
}

module.exports = { RULES, POINTS, scoreOf };
