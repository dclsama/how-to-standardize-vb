/**
 * 实验 A2 — 原始面条代码
 *
 * 这是一个故意写得混乱的订单处理函数。
 * 包含：嵌套条件、魔法数字、重复代码、混合关注点。
 * 行为正确但结构糟糕，用作重构实验的输入。
 */

function processOrder(items, customer, discountCode) {
  // 计算商品总额
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var itemTotal = item.price * item.quantity;
    total = total + itemTotal;
  }

  // 计算税费
  var taxRate = 0.08;
  if (customer.state === 'CA') {
    taxRate = 0.0725;
  } else if (customer.state === 'NY') {
    taxRate = 0.08875;
  } else if (customer.state === 'TX') {
    taxRate = 0.0625;
  }
  var tax = total * taxRate;

  // 应用折扣
  var discount = 0;
  if (discountCode === 'VIP10') {
    discount = total * 0.1;
  } else if (discountCode === 'SAVE20') {
    if (total > 100) {
      discount = total * 0.2;
    } else {
      discount = 0;
    }
  } else if (discountCode === 'FLAT5') {
    discount = 5;
  } else if (discountCode && discountCode !== '') {
    discount = total * 0.05;
  }

  // 计算运费
  var shipping = 0;
  if (total > 200) {
    shipping = 0;
  } else if (total > 100) {
    if (customer.state === 'AK' || customer.state === 'HI') {
      shipping = 25;
    } else {
      shipping = 10;
    }
  } else if (total > 50) {
    if (customer.state === 'AK' || customer.state === 'HI') {
      shipping = 30;
    } else {
      shipping = 15;
    }
  } else {
    if (customer.state === 'AK' || customer.state === 'HI') {
      shipping = 35;
    } else {
      shipping = 20;
    }
  }

  // 海外运费
  if (customer.country !== 'US') {
    shipping = shipping + 50;
    tax = 0;
  }

  // 格式化输出
  var finalTotal = total + tax - discount + shipping;
  var summary = 'Order Summary\n';
  summary = summary + '----------------\n';
  for (var i = 0; i < items.length; i++) {
    summary = summary + items[i].name + ' x' + items[i].quantity + ': $' + (items[i].price * items[i].quantity).toFixed(2) + '\n';
  }
  summary = summary + '----------------\n';
  summary = summary + 'Subtotal: $' + total.toFixed(2) + '\n';
  summary = summary + 'Tax: $' + tax.toFixed(2) + '\n';
  if (discount > 0) {
    summary = summary + 'Discount: -$' + discount.toFixed(2) + '\n';
  }
  summary = summary + 'Shipping: $' + shipping.toFixed(2) + '\n';
  summary = summary + 'Total: $' + finalTotal.toFixed(2);

  return {
    subtotal: parseFloat(total.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    discount: parseFloat(discount.toFixed(2)),
    shipping: parseFloat(shipping.toFixed(2)),
    total: parseFloat(finalTotal.toFixed(2)),
    summary: summary
  };
}

// 导出（Node.js 环境）
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { processOrder };
}
