import { Router } from 'express';
import { ensurePassportAuthenticated } from '../../middlewares/Passport/protectedMid.mjs';
import { getProtectedPage } from '../../controllers/passport/passportController.mjs';

const protectedRouter = Router();

protectedRouter.get('/', ensurePassportAuthenticated, getProtectedPage);

export default protectedRouter;