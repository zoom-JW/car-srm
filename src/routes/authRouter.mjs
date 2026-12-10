import { Router } from 'express';
import {
    getLoginPage,
    postLogin,
    getRegisterPage,
    postRegister,
    getCurrentUser,
    logout
} from '../controllers/authController.mjs';
import { verifyJwtCookie } from '../middlewares/jwtAuthMid.mjs';

const authRouter = Router();

authRouter.route('/login')
    .get(getLoginPage)
    .post(postLogin);

authRouter.route('/register')
    .get(getRegisterPage)
    .post(postRegister);

authRouter.get('/me', verifyJwtCookie, getCurrentUser);

authRouter.route('/logout')
    .get(logout)
    .post(logout);

export default authRouter;
