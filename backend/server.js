import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import {
  sendOrderPlacedEmails,
  sendOrderStatusEmail,
  sendPaymentUpdateEmail,
} from './services/mailer.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.EMAIL_SERVER_PORT || process.env.PORT) || 4000;

app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || true,
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'WearVibe Notification API' });
});

app.post('/api/notify/order-placed', async (req, res) => {
  try {
    const { order } = req.body;
    if (!order?.order_number) {
      return res.status(400).json({ message: 'Order payload required.' });
    }
    await sendOrderPlacedEmails(order);
    res.json({ message: 'Order confirmation & admin notification sent.' });
  } catch (err) {
    console.error('Order email error:', err.message);
    res.status(500).json({ message: 'Failed to send order email.', error: err.message });
  }
});

app.post('/api/notify/order-status', async (req, res) => {
  try {
    const { order } = req.body;
    if (!order?.order_number) {
      return res.status(400).json({ message: 'Order payload required.' });
    }
    await sendOrderStatusEmail(order);
    res.json({ message: 'Order status email sent.' });
  } catch (err) {
    console.error('Status email error:', err.message);
    res.status(500).json({ message: 'Failed to send status email.', error: err.message });
  }
});

app.post('/api/notify/payment-update', async (req, res) => {
  try {
    const { order } = req.body;
    if (!order?.order_number) {
      return res.status(400).json({ message: 'Order payload required.' });
    }
    await sendPaymentUpdateEmail(order);
    res.json({ message: 'Admin payment update email sent.' });
  } catch (err) {
    console.error('Payment email error:', err.message);
    res.status(500).json({ message: 'Failed to send payment email.', error: err.message });
  }
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`WearVibe Notification API running on http://localhost:${PORT}`);
  });
}

export default app;
