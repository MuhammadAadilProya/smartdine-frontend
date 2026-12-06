/**
 * Customer ki apni receipt, WhatsApp ke liye.
 *
 * Link mein koi number nahi — wa.me/?text=... WhatsApp ka contact picker
 * kholta hai aur customer khud chunta hai kisko bhejna hai (aam taur pe
 * "Message yourself"). Uska number kahin nahi jata, restaurant ko bhi nahi.
 */

export function buildReceiptText(order, restaurantName = 'SmartDine') {
  if (!order) return '';

  const rows = order.items.map((i) => `${i.quantity}× ${i.name} — Rs ${i.price * i.quantity}`);

  const time = new Date(order.createdAt ?? Date.now()).toLocaleString('en-PK', {
    timeZone: 'Asia/Karachi',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

  return [
    `${restaurantName} — your receipt`,
    `Table ${order.tableNumber} · ${time}`,
    '',
    ...rows,
    '',
    `Total: Rs ${order.totalPrice}`,
    `Order #${String(order._id ?? '').slice(-6)}`,
  ].join('\n');
}

export function receiptWhatsAppUrl(order, restaurantName) {
  return `https://wa.me/?text=${encodeURIComponent(buildReceiptText(order, restaurantName))}`;
}
