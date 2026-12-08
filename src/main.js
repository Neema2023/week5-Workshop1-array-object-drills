import "./style.css";
import { orders } from "../data.js";
import { orderTotal, delivered, revenueByDistrict, averageRating, itemSales } from "../helpers.js";

// innerHTML is acceptable here because the data is our own, not user input
const $ = (selector) => document.querySelector(selector);

// Stat cards
const sales = itemSales(orders);
const best = sales.filter(({ qty }) => qty === sales[0].qty).map(({ name }) => name).join(" and ");
const stats = {
  "Total revenue (RWF)": delivered(orders).reduce((sum, o) => sum + orderTotal(o), 0).toLocaleString(),
  "Delivered orders": delivered(orders).length,
  "Average rating": averageRating(orders),
  "Best-selling item": best,
};
$("#stats").innerHTML = Object.entries(stats).map(([label, value]) => `
  <article class="rounded-xl border-t-4 border-orange-500 bg-white p-4">
    <h2 class="text-sm text-stone-600">${label}</h2>
    <p class="text-2xl font-bold">${value}</p>
  </article>`).join("");

// Bar chart
const revenue = Object.entries(revenueByDistrict(orders));
const max = Math.max(...revenue.map(([, value]) => value));
$("#chart").innerHTML = revenue.map(([district, value]) => `
  <div>
    <p>${district}: ${value.toLocaleString()}</p>
    <div class="h-4 rounded bg-orange-500" data-width="${(value / max) * 100}%"></div>
  </div>`).join("");
document.querySelectorAll("[data-width]").forEach((bar) => (bar.style.width = bar.dataset.width));

// Table and filters (state, then render)
const badge = {
  delivered: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800",
};
const filters = ["all", "delivered", "pending", "cancelled"];
let current = "all";

const render = () => {
  $("#filters").innerHTML = filters.map((f) => `
    <button data-filter="${f}" aria-pressed="${f === current}"
      class="rounded-full px-4 py-2 capitalize ${f === current ? "bg-orange-500 font-bold text-stone-900" : "bg-white"}">${f}</button>`).join("");
  $("#rows").innerHTML = orders
    .filter(({ status }) => current === "all" || status === current)
    .map((order) => {
      const { id, customer: { name, district }, status } = order;
      return `<tr class="border-t">
        <td class="p-3">${id}</td><td class="p-3">${name}</td><td class="p-3">${district}</td>
        <td class="p-3">${orderTotal(order).toLocaleString()}</td>
        <td class="p-3"><span class="rounded-full px-3 py-1 text-sm ${badge[status]}">${status}</span></td>
      </tr>`;
    }).join("");
};

$("#filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  current = button.dataset.filter;
  render();
});
render();
