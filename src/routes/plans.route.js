import express from 'express';
import { getPlans } from '../controllers/plans.controller.js';

const router = express.Router();

router.get('/', getPlans);
router.get('/:slug', getPlans);

export default router;