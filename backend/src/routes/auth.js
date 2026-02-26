import { Router } from 'express';
import * as authService from '../services/authService.js';

const router = Router();

router.post('/register', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  try {
    const result = await authService.register(email, password);
    res.status(201).json(result);
  } catch (e) {
    const code = e.statusCode ?? 500;
    res.status(code).json({ error: e.message ?? 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  try {
    const result = await authService.login(email, password);
    res.json(result);
  } catch (e) {
    const code = e.statusCode ?? 500;
    res.status(code).json({ error: e.message ?? 'Login failed' });
  }
});

export default router;
