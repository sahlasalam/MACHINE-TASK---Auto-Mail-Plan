import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import * as recipientsService from '../services/recipientsService.js';

const router = Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  const filters = {};
  if (req.query.tag) filters.tag = req.query.tag;
  if (req.query.email) filters.email = req.query.email;
  if (req.query.name) filters.name = req.query.name;
  try {
    const list = await recipientsService.listRecipients(req.userId, filters);
    res.json(list);
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'Could not list recipients' });
  }
});

router.post('/', async (req, res) => {
  try {
    const recipient = await recipientsService.createRecipient(req.userId, req.body);
    res.status(201).json(recipient);
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'Could not add recipient' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const recipient = await recipientsService.updateRecipient(
      req.params.id,
      req.userId,
      req.body
    );
    if (!recipient) return res.status(404).json({ error: 'Recipient not found' });
    res.json(recipient);
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'Could not update recipient' });
  }
});

export default router;
