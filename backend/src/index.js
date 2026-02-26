import express from 'express';
import cors from 'cors';
import { config } from './config/index.js';
import { initFirestore } from './config/firestore.js';
import authRoutes from './routes/auth.js';
import mailPlansRoutes from './routes/mailPlans.js';
import recipientsRoutes from './routes/recipients.js';
import { startScheduler } from './services/schedulerService.js';

initFirestore();
startScheduler();

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/auth', authRoutes);
app.use('/mail-plans', mailPlansRoutes);
app.use('/recipients', recipientsRoutes);

app.use((err, req, res, next) => {
  const status = err.statusCode ?? 500;
  const message = err.message ?? 'Something went wrong';
  res.status(status).json({ error: message });
});

app.listen(config.port, () => {
  console.log(`API on http://localhost:${config.port}`);
});
