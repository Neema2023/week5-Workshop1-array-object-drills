export const orderTotal = ({ items }) => items.reduce((sum, { price, qty }) => sum + price * qty, 0);

export const delivered = (list) => list.filter(({ status }) => status === "delivered");

export const revenueByDistrict = (list) =>
  delivered(list).reduce((acc, order) => {
    const { district } = order.customer;
    return { ...acc, [district]: (acc[district] ?? 0) + orderTotal(order) };
  }, {});

export const averageRating = (list) => {
  const ratings = list.map(({ rating }) => rating).filter((r) => r !== null);
  return ratings.length ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)) : 0;
};

export const itemSales = (list) =>
  Object.entries(
    list.flatMap(({ items }) => items).reduce(
      (acc, { name, qty }) => ({ ...acc, [name]: (acc[name] ?? 0) + qty }), {})
  )
    .map(([name, qty]) => ({ name, qty }))
    .toSorted((a, b) => b.qty - a.qty);
