// Page code for the "Meta Checkout" page (slug: meta-checkout).
// Text element ID on the page: statusText

import wixLocation from "wix-location";
import wixWindow from "wix-window";
import { parseMetaProducts } from "public/utils.js";
import { createMetaCheckout } from "backend/checkout.web.js";

const SHOP_URL = "https://www.aalonsopetite.store/";

// The page background is black, so the message is set in white.
function showMessage(inner) {
  const el = $w("#statusText");
  if (el && "html" in el) {
    el.html = `<p style="color:#ffffff;text-align:center;font-size:22px">${inner}</p>`;
  }
}

$w.onReady(async () => {
  showMessage("Redirecting to checkout...");
  // Page code also runs during server rendering, where it cannot redirect.
  // Only build the checkout in the shopper's browser.
  if (wixWindow.rendering.env !== "browser") return;

  const { items, coupon } = parseMetaProducts(wixLocation.url);

  if (!items.length) {
    showMessage(`Your basket is empty. <a href="${SHOP_URL}" style="color:#ffffff">Back to the shop</a>`);
    return;
  }

  try {
    const checkoutUrl = await createMetaCheckout(items, coupon);
    wixLocation.to(checkoutUrl);
  } catch (err) {
    console.error("Meta checkout failed", err, items, coupon);
    showMessage(
      `Sorry, we couldn't open checkout. <a href="${SHOP_URL}" style="color:#ffffff">Back to the shop</a>`
    );
  }
});
