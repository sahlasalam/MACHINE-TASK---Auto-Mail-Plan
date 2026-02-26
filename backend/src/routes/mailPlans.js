import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import * as mailPlansService from '../services/mailPlansService.js';
import { triggerPlanNow } from '../services/schedulerService.js';

const router = Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const plans = await mailPlansService.listMailPlans(req.userId);
    res.json(plans);
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'Could not list plans' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const plan = await mailPlansService.getMailPlan(req.params.id, req.userId);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    res.json(plan);
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'Could not load plan' });
  }
});

router.post('/', async (req, res) => {
  try {
    const plan = await mailPlansService.createMailPlan(req.userId, req.body);
    res.status(201).json(plan);
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'Could not create plan' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const plan = await mailPlansService.updateMailPlan(req.params.id, req.userId, req.body);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    res.json(plan);
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'Could not update plan' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await mailPlansService.deleteMailPlan(req.params.id, req.userId);
    if (!ok) return res.status(404).json({ error: 'Plan not found' });
    res.status(204).send();
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'Could not delete plan' });
  }
});

router.post('/:id/duplicate', async (req, res) => {
  try {
    const plan = await mailPlansService.duplicateMailPlan(req.params.id, req.userId);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    res.status(201).json(plan);
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'Could not duplicate plan' });
  }
});

router.post('/:id/trigger', async (req, res) => {
  try {
    const result = await triggerPlanNow(req.params.id, req.userId);
    if (result.error) {
      const code = result.error === 'Forbidden' ? 403 : 404;
      return res.status(code).json({ error: result.error });
    }
    res.json({ sent: result.sent });
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'Trigger failed' });
  }
});

export default router;
