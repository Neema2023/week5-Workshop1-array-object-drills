import { orders } from "./data.js";
import { orderTotal, delivered, revenueByDistrict, averageRating, itemSales } from "./helpers.js";

const ORIGINAL = JSON.stringify(orders);
const check = (station) => console.log(`${station} unchanged:`, JSON.stringify(orders) === ORIGINAL);
const show = (number, value) => console.log(`${number}.`, JSON.stringify(value));

// Station 1: map, filter, find
show(1, orders.map(({ id }) => id));
show(2, orders.map(({ customer: { name } }) => name));
show(3, delivered(orders));
show(4, orders.filter(({ customer: { district } }) => district === "Gasabo"));
show(5, orders.find(({ id }) => id === 106));
show(6, orders.some(({ rating }) => rating !== null && rating <= 3));
show(7, orders.filter(({ status }) => status === "pending").every(({ rating }) => rating === null));
show(8, [...new Set(orders.map(({ customer: { name } }) => name))]);
check("Station 1");

// Station 2: reduce
show(9, orders.map((order) => ({ ...order, total: orderTotal(order) })));
show(10, delivered(orders).reduce((sum, order) => sum + orderTotal(order), 0));
show(11, averageRating(orders));
show(12, orders.flatMap(({ items }) => items)
  .filter(({ name }) => name === "Brochette")
  .reduce((sum, { qty }) => sum + qty, 0));
show(13, orders.reduce((best, order) => (orderTotal(order) > orderTotal(best) ? order : best)));
show(14, orders.reduce((acc, { status }) => ({ ...acc, [status]: (acc[status] ?? 0) + 1 }), {}));
check("Station 2");

// Station 3: grouping and ranking
show(15, revenueByDistrict(orders));
show(16, Object.entries(Object.groupBy(orders, ({ date }) => date)).map(([date, group]) => ({
  date,
  count: group.length,
  // revenue counts delivered orders only
  revenue: delivered(group).reduce((sum, order) => sum + orderTotal(order), 0),
})));
// Note: there are ties (two items at 6, three items at 3). Ties keep first-seen order.
show(17, itemSales(orders).slice(0, 3));
// "spent" counts delivered orders only, because cancelled and pending are not completed sales
show(18, Object.entries(Object.groupBy(orders, ({ customer }) => customer.name))
  .map(([name, group]) => ({
    name,
    orders: group.length,
    spent: delivered(group).reduce((sum, order) => sum + orderTotal(order), 0),
  }))
  .toSorted((a, b) => b.spent - a.spent));
show(19, Object.fromEntries(orders.flatMap(({ items }) => items).map(({ name, price }) => [name, price])));
check("Station 3");

// Station 4: immutable updates
const updateOrder = (list, id, change) => list.map((o) => (o.id === id ? change(o) : o));

const markDelivered = (list, id) =>
  updateOrder(list, id, (o) => (o.status === "pending" ? { ...o, status: "delivered" } : o));
const rateOrder = (list, id, rating) =>
  list.some((o) => o.id === id && o.status === "delivered")
    ? updateOrder(list, id, (o) => ({ ...o, rating }))
    : list;
const changeDistrict = (list, id, district) =>
  updateOrder(list, id, (o) => ({ ...o, customer: { ...o.customer, district } }));
const addItem = (list, id, item) =>
  updateOrder(list, id, (o) => ({ ...o, items: [...o.items, item] }));
const removeCancelled = (list) => list.filter(({ status }) => status !== "cancelled");
const applyDiscount = (list, percent) =>
  list.map((o) => ({
    ...o,
    items: o.items.map((i) => ({ ...i, price: Math.round(i.price * (1 - percent / 100)) })),
  }));

const byId = (list, id) => list.find((o) => o.id === id);
show(20, byId(markDelivered(orders, 105), 105));
show(21, byId(rateOrder(orders, 102, 5), 102));
show("21 (not delivered, same array)", rateOrder(orders, 105, 5) === orders);
show(22, byId(changeDistrict(orders, 101, "Kicukiro"), 101));
show(23, byId(addItem(orders, 102, { name: "Tea", price: 800, qty: 1 }), 102));
show(24, removeCancelled(orders).map(({ id }) => id));
show(25, applyDiscount(orders, 10));
check("Station 4");
