
import { Router } from 'express';
import { setTheme } from '../controllers/themeController.mjs';

const router = Router();

router.route('/')
    .get(setTheme)
    .post(setTheme);

router.get('/:mode', setTheme);

export default router;