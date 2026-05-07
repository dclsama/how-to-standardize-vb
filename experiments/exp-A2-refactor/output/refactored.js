// ── Constants ──────────────────────────────────────────────────────────────

const TAX_RATES = {
  DEFAULT: 0.08,
  CA: 0.0725,
  NY: 0.08875,
  TX: 0.0625,
};

const DISCOUNT_CODES = {
  VIP10: { type: 'percentage', rate: 0.1 },
  SAVE20: { type: 'conditionalPercentage', rate: 0.2, threshold: 100 },
  FLAT5: { type: 'flat', amount: 5 },
  DEFAULT_RATE: 0.05,
};

const SHIPPING_THRESHOLDS = [
  { threshold: 200, standard: 0, alaskaHawaii: 0 },
  { threshold: 100, standard: 10, alaskaHawaii: 25 },
  { threshold: 50, standard: 15, alaskaHawaii: 30 },
  { threshold: 0, standard: 20, alaskaHawaii: 35 },
];

const ALASKA_HAWAII_STATES = ['AK', 'HI'];
const INTERNATIONAL_SHIPPING_SURCHARGE = 50;

const SUMMARY_SEPARATOR = '----------------';

// ── Helpers ────────────────────────────────────────────────────────────────

/**
 * Round a number to 2 decimal places (matching parseFloat(x.toFixed(2))).
 * @param {number} value
 * @returns {number}
 */
function round2(value) {
  return parseFloat(value.toFixed(2));
}

/**
 * Check whether a shipping address is in Alaska or Hawaii.
 * @param {{ state: string }} customer
 * @returns {boolean}
 */
function isAlaskaOrHawaii(customer) {
  return ALASKA_HAWAII_STATES.includes(customer.state);
}

/**
 * Check whether the order is international (non-US).
 * @param {{ country: string }} customer
 * @returns {boolean}
 */
function isInternational(customer) {
  return customer.country !== 'US';
}

// ── Core calculation functions ─────────────────────────────────────────────

/**
 * Calculate the subtotal from a list of items.
 * @param {Array<{ price: number, quantity: number }>} items
 * @returns {number}
 */
function calculateSubtotal(items) {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

/**
 * Calculate tax based on subtotal and customer location.
 * International orders are taxed at 0%.
 * @param {number} subtotal
 * @param {{ state: string, country: string }} customer
 * @returns {number}
 */
function calculateTax(subtotal, customer) {
  if (isInternational(customer)) {
    return 0;
  }
  const rate = TAX_RATES[customer.state] ?? TAX_RATES.DEFAULT;
  return subtotal * rate;
}

/**
 * Calculate the discount based on subtotal and discount code.
 * @param {number} subtotal
 * @param {string|null|undefined} discountCode
 * @returns {number}
 */
function calculateDiscount(subtotal, discountCode) {
  if (!discountCode || discountCode === '') {
    return 0;
  }

  if (discountCode === 'VIP10') {
    return subtotal * DISCOUNT_CODES.VIP10.rate;
  }

  if (discountCode === 'SAVE20') {
    if (subtotal > DISCOUNT_CODES.SAVE20.threshold) {
      return subtotal * DISCOUNT_CODES.SAVE20.rate;
    }
    return 0;
  }

  if (discountCode === 'FLAT5') {
    return DISCOUNT_CODES.FLAT5.amount;
  }

  // Any other non-empty discount code gets a 5% discount
  return subtotal * DISCOUNT_CODES.DEFAULT_RATE;
}

/**
 * Calculate domestic shipping cost based on subtotal and customer state.
 * @param {number} subtotal
 * @param {{ state: string }} customer
 * @returns {number}
 */
function calculateDomesticShipping(subtotal, customer) {
  for (const tier of SHIPPING_THRESHOLDS) {
    if (subtotal > tier.threshold) {
      return isAlaskaOrHawaii(customer)
        ? tier.alaskaHawaii
        : tier.standard;
    }
  }
  // Fallback: subtotal is 0 (does not satisfy any > threshold, including > 0)
  const lowestTier = SHIPPING_THRESHOLDS[SHIPPING_THRESHOLDS.length - 1];
  return isAlaskaOrHawaii(customer) ? lowestTier.alaskaHawaii : lowestTier.standard;
}

/**
 * Calculate total shipping cost, including international surcharge.
 * @param {number} subtotal
 * @param {{ state: string, country: string }} customer
 * @returns {number}
 */
function calculateShipping(subtotal, customer) {
  let shipping = calculateDomesticShipping(subtotal, customer);

  if (isInternational(customer)) {
    shipping += INTERNATIONAL_SHIPPING_SURCHARGE;
  }

  return shipping;
}

// ── Summary formatting ────────────────────────────────────────────────────

/**
 * Build the order summary text.
 * @param {Array<{ name: string, price: number, quantity: number }>} items
 * @param {number} subtotal
 * @param {number} tax
 * @param {number} discount
 * @param {number} shipping
 * @param {number} finalTotal
 * @returns {string}
 */
function formatSummary(items, subtotal, tax, discount, shipping, finalTotal) {
  const lines = [];

  lines.push('Order Summary');
  lines.push(SUMMARY_SEPARATOR);

  for (const item of items) {
    const lineTotal = (item.price * item.quantity).toFixed(2);
    lines.push(`${item.name} x${item.quantity}: $${lineTotal}`);
  }

  lines.push(SUMMARY_SEPARATOR);
  lines.push(`Subtotal: $${subtotal.toFixed(2)}`);
  lines.push(`Tax: $${tax.toFixed(2)}`);

  if (discount > 0) {
    lines.push(`Discount: -$${discount.toFixed(2)}`);
  }

  lines.push(`Shipping: $${shipping.toFixed(2)}`);
  lines.push(`Total: $${finalTotal.toFixed(2)}`);

  return lines.join('\n');
}

// ── Main function ─────────────────────────────────────────────────────────

/**
 * Process an order: calculate subtotal, tax, discount, shipping, and final
 * total, then format a summary string.
 *
 * @param {Array<{ name: string, price: number, quantity: number }>} items
 * @param {{ state: string, country: string }} customer
 * @param {string} discountCode
 * @returns {{
 *   subtotal: number,
 *   tax: number,
 *   discount: number,
 *   shipping: number,
 *   total: number,
 *   summary: string
 * }}
 */
function processOrder(items, customer, discountCode) {
  const subtotal = calculateSubtotal(items);
  const tax = calculateTax(subtotal, customer);
  const discount = calculateDiscount(subtotal, discountCode);
  const shipping = calculateShipping(subtotal, customer);
  const finalTotal = subtotal + tax - discount + shipping;
  const summary = formatSummary(items, subtotal, tax, discount, shipping, finalTotal);

  return {
    subtotal: round2(subtotal),
    tax: round2(tax),
    discount: round2(discount),
    shipping: round2(shipping),
    total: round2(finalTotal),
    summary,
  };
}

module.exports = { processOrder };
