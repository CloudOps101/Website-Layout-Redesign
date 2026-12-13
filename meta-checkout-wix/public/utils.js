// public/utils.js
// Reads Meta's link: ?products=ID:qty,ID:qty&coupon=CODE&cart_origin=meta_shops
// URLSearchParams decodes %3A and %2C, so splitting on ":" and "," works.

export function parseMetaProducts(url) {
  const params = new URL(url).searchParams;
  const products = params.get("products");
  const coupon = (params.get("coupon") || "").trim() || null;
  if (!products) return { items: [], coupon };

  // Merge repeated IDs so one product never appears twice.
  const byId = {};
  products.split(",").forEach((entry) => {
    const [rawId, rawQty] = entry.split(":");
    const productId = (rawId || "").trim();
    if (!productId) return;
    const quantity = Math.max(1, parseInt(rawQty, 10) || 1);
    byId[productId] = (byId[productId] || 0) + quantity;
  });

  const items = Object.keys(byId).map((productId) => ({
    productId,
    quantity: byId[productId],
  }));
  return { items, coupon };
}
