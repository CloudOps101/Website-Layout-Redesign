// backend/checkout.web.js
// Builds a fresh Wix checkout from Meta's items and returns its URL.
// A new checkout per call = "cart cleared on each call", as Meta requires.

import { Permissions, webMethod } from "wix-web-module";
import { checkout } from "wix-ecom-backend";
import { getProductVariants } from "wix-stores-backend";
import wixData from "wix-data";

const STORES_APP_ID = "215238eb-22a5-4c36-9e7b-e7c08025e04e";
// Older ID from a Wix tutorial; only switch to it if creation fails with the one above.
// const STORES_APP_ID = "1380b703-ce81-ff05-f115-39571d94dfcd";

const SIZE_KEY = /^size$/i;
const MEDIUM = /^(m|medium|med)$/i;
// Add-on options such as "Add Our EIP Customer Package": prefer the "no" choice.
const NO_ADDON = /^\s*(not\b|no\b|none\b|without\b)/i;

// Wix's Meta feed lists each size as its own item: "<productId>_<n>",
// where n is the variant's position in the product's variant list.
// Plain product IDs (no suffix) are accepted too.
const VARIANT_REF = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})_(\d+)$/i;

function splitMetaId(rawId) {
  const id = String(rawId || "").trim();
  const m = VARIANT_REF.exec(id);
  return m ? { productId: m[1], index: Number(m[2]) } : { productId: id, index: null };
}

function choicesKey(choices) {
  const c = choices || {};
  return Object.keys(c).sort().map((k) => `${k}=${c[k]}`).join("|");
}

// Stock per variant: { inStock, quantity }, keyed by variant ID and by choices.
// Stores/Variants items carry stock as { trackQuantity, quantity, inStock }.
// quantity is null when the shop does not track inventory for it.
// If this lookup fails, every variant counts as in stock.
async function getStock(productId) {
  const stock = {};
  try {
    const res = await wixData
      .query("Stores/Variants")
      .eq("productId", productId)
      .limit(100)
      .find({ suppressAuth: true });
    res.items.forEach((v) => {
      const s = v.stock || {};
      const entry = {
        inStock: s.inStock !== false,
        quantity: s.trackQuantity && typeof s.quantity === "number" ? s.quantity : null,
      };
      if (v.variantId) stock[v.variantId] = entry;
      stock[choicesKey(v.choices)] = entry;
    });
  } catch (err) {
    console.warn("Meta checkout: stock lookup failed for", productId, err);
  }
  return stock;
}

// Sizes in this shop look like "10 |  M": Medium if any "|" part is M/Medium.
function isMedium(value) {
  return String(value)
    .split("|")
    .some((part) => MEDIUM.test(part.trim()));
}

// Pick one variant for the requested quantity.
// If Meta named the exact variant (index) and it is visible and in stock, use it.
// Otherwise: visible, in stock and with enough stock; size Medium if possible,
// else the first size that has enough; "no" for any add-on option.
async function pickVariantId(productId, quantity, index) {
  let variants = [];
  try {
    variants = await getProductVariants(productId, {});
  } catch (err) {
    console.warn("Meta checkout: variant lookup failed for", productId, err);
    return null;
  }
  const withChoices = variants.filter((v) => Object.keys(v.choices || {}).length);
  if (!withChoices.length) return null; // simple product, no options needed

  const stock = await getStock(productId);
  const info = (v) =>
    stock[v._id] || stock[choicesKey(v.choices)] || { inStock: true, quantity: null };
  const visible = (v) => !v.variant || v.variant.visible !== false;
  const inStock = (v) => info(v).inStock;
  const enough = (v) => info(v).quantity === null || info(v).quantity >= quantity;

  const exact = index === null ? null : variants[index];
  if (exact && Object.keys(exact.choices || {}).length && visible(exact) && inStock(exact)) {
    return exact._id || exact.id || null;
  }

  // Never add a paid extra the shopper did not choose: "no" on add-ons
  // outranks Medium, and Medium outranks other sizes.
  const score = (v) => {
    let s = 0;
    Object.keys(v.choices).forEach((k) => {
      if (SIZE_KEY.test(k)) {
        if (isMedium(v.choices[k])) s += 10;
      } else if (NO_ADDON.test(String(v.choices[k]))) {
        s += 100;
      }
    });
    return s;
  };
  const best = (list) =>
    list.reduce((a, v) => (a === null || score(v) > score(a) ? v : a), null);

  const chosen =
    best(withChoices.filter((v) => visible(v) && inStock(v) && enough(v))) ||
    best(withChoices.filter((v) => visible(v) && inStock(v))) ||
    best(withChoices.filter(visible)) ||
    withChoices[0];
  return chosen._id || chosen.id || null;
}

async function buildLineItems(items) {
  return Promise.all(
    items.map(async (item) => {
      const { productId, index } = splitMetaId(item.productId);
      const catalogReference = {
        appId: STORES_APP_ID,
        catalogItemId: productId,
      };
      const variantId = await pickVariantId(productId, item.quantity, index);
      if (variantId) catalogReference.options = { variantId };
      return { quantity: item.quantity, catalogReference };
    })
  );
}

export const createMetaCheckout = webMethod(
  Permissions.Anyone,
  async (items, couponCode) => {
    if (!Array.isArray(items) || !items.length) {
      throw new Error("No products in link");
    }
    const lineItems = await buildLineItems(items);

    let newCheckout;
    try {
      newCheckout = await checkout.createCheckout({
        lineItems,
        channelType: "WEB",
        ...(couponCode ? { couponCode } : {}),
      });
    } catch (err) {
      // A bad or expired coupon should not block the sale: retry without it.
      if (!couponCode) throw err;
      console.warn("Meta checkout: retrying without coupon", couponCode, err);
      newCheckout = await checkout.createCheckout({ lineItems, channelType: "WEB" });
    }

    const { checkoutUrl } = await checkout.getCheckoutUrl(newCheckout._id);
    return checkoutUrl;
  }
);
