import express from 'express';
import { getPlanBySlug, getPlans } from '../controllers/plans.controller.js';

const router = express.Router();

router.get('/plans', getPlans);
router.get('/plans/:slug', getPlanBySlug);

export default router;