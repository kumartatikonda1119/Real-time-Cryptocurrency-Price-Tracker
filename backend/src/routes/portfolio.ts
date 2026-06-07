import { Router } from 'express';
import { getPortfolio, addHolding, updateHolding, removeHolding } from '../controllers/portfolioController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.get('/', getPortfolio);
router.post('/', addHolding);
router.put('/:coinId', updateHolding);
router.delete('/:coinId', removeHolding);

export default router;
