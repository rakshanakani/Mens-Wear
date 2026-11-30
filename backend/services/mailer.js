import nodemailer from 'nodemailer';

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

function buildItemsHtml(items = []) {
  return items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #eee;">${i.product_name} (${i.selected_size || '-'}, ${i.selected_color || '-'})</td>
          <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:center;">${i.quantity}</td>
          <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">${formatINR(i.unit_price * i.quantity)}</td>
        </tr>`
    )
    .join('');
}

/**
 * Sends order confirmation to customer AND new order alert to admin.
 */
export async function sendOrderPlacedEmails(order) {
  const transporter = createTransporter();
  const from = `"WearVibe" <${process.env.SMTP_USER}>`;
  const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER;

  const itemsTable = `
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:12px;">
      <thead>
        <tr style="border-bottom:2px solid #1c1917;text-align:left;">
          <th style="padding:8px 0;">Item</th>
          <th style="padding:8px 0;text-align:center;">Qty</th>
          <th style="padding:8px 0;text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>${buildItemsHtml(order.items)}</tbody>
    </table>
  `;

  const sends = [];

  if (order.customer_email) {
    sends.push(
      transporter.sendMail({
        from,
        to: order.customer_email,
        subject: `Order Confirmed: ${order.order_number} — WearVibe`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#1c1917;">
            <h2 style="color:#b36630;">Thank you for your order, ${order.shipping_name}!</h2>
            <p>Your order <strong>${order.order_number}</strong> has been received and is being processed.</p>
            ${itemsTable}
            <p style="margin-top:16px;font-size:16px;"><strong>Total Amount: ${formatINR(order.total_amount)}</strong></p>
            <p style="font-size:13px;color:#57534e;">
              Shipping to: ${order.shipping_address}, ${order.shipping_city}, ${order.shipping_state} - ${order.shipping_pincode}
            </p>
          </div>
        `,
      })
    );
  }

  sends.push(
    transporter.sendMail({
      from,
      to: adminEmail,
      subject: `[Admin] New Order Received: ${order.order_number} (${formatINR(order.total_amount)})`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#1c1917;">
          <h2>New Order Received — ${order.order_number}</h2>
          <p><strong>Customer:</strong> ${order.shipping_name} (${order.customer_email || 'N/A'})</p>
          <p><strong>Phone:</strong> ${order.shipping_phone}</p>
          <p><strong>Payment:</strong> ${String(order.payment_method || '').toUpperCase()} (${order.payment_status})</p>
          ${itemsTable}
          <p style="margin-top:16px;font-size:16px;"><strong>Order Total: ${formatINR(order.total_amount)}</strong></p>
        </div>
      `,
    })
  );

  await Promise.all(sends);
}

/**
 * Sends order status update email to customer.
 */
export async function sendOrderStatusEmail(order) {
  if (!order.customer_email) return;
  const transporter = createTransporter();
  const from = `"WearVibe" <${process.env.SMTP_USER}>`;

  await transporter.sendMail({
    from,
    to: order.customer_email,
    subject: `Order ${order.order_number} Status: ${String(order.order_status).toUpperCase()} — WearVibe`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#1c1917;">
        <h2 style="color:#b36630;">Order Status Updated</h2>
        <p>Hi ${order.shipping_name || order.customer_name || 'Customer'},</p>
        <p>Your order <strong>${order.order_number}</strong> is now:</p>
        <p style="display:inline-block;padding:10px 18px;background:#1c1917;color:#fff;border-radius:8px;font-weight:bold;text-transform:uppercase;">
          ${order.order_status}
        </p>
        <p style="margin-top:16px;font-size:13px;color:#57534e;">Order Total: ${formatINR(order.total_amount)}</p>
      </div>
    `,
  });
}

/**
 * Sends payment status update notification to admin.
 */
export async function sendPaymentUpdateEmail(order) {
  const transporter = createTransporter();
  const from = `"WearVibe" <${process.env.SMTP_USER}>`;
  const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER;

  await transporter.sendMail({
    from,
    to: adminEmail,
    subject: `[Admin] Payment Update for ${order.order_number}: ${String(order.payment_status).toUpperCase()}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#1c1917;">
        <h2>Payment Status Updated</h2>
        <p><strong>Order:</strong> ${order.order_number}</p>
        <p><strong>Customer:</strong> ${order.shipping_name || order.customer_name} (${order.customer_email || 'N/A'})</p>
        <p><strong>Amount:</strong> ${formatINR(order.total_amount)}</p>
        <p><strong>Payment Method:</strong> ${String(order.payment_method || '').toUpperCase()}</p>
        <p><strong>New Payment Status:</strong> <strong style="text-transform:uppercase;color:#b36630;">${order.payment_status}</strong></p>
      </div>
    `,
  });
}
