import { Router } from 'express';
import {
    getPassportLoginPage,
    postPassportLogin,
    getPassportRegisterPage,
    postPassportRegister,
    postPassportLogout
} from '../../controllers/passport/passportController.mjs';

const passportRouter = Router();

passportRouter.route('/login')
    .get(getPassportLoginPage)
    .post(postPassportLogin);

passportRouter.route('/register')
    .get(getPassportRegisterPage)
    .post(postPassportRegister);

passportRouter.route('/logout')
    .get(postPassportLogout)
    .post(postPassportLogout);

export default passportRouter;