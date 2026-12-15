import { Router } from "express";
import { usersControllers, userIdControllers } from "../controllers/usersController.mjs";
import { verifyJwtCookie } from "../middlewares/jwtAuthMid.mjs";
import { requireAdmin, requireAdminOrSelf } from "../middlewares/userAccessMid.mjs";
import { validateUser, validateObjectId } from "../middlewares/validation.mjs";

const router = Router();
const { getUsers, createUser } = usersControllers;
const { getUserId, putUserId, deleteUserId } = userIdControllers;
const { validateCreateUser, validateUpdateUser } = validateUser;

router.route('/')
    .get(getUsers)
    .post(verifyJwtCookie, requireAdmin, validateCreateUser, createUser);

router.route('/:userId')
    .all(validateObjectId('userId'))
    .get(getUserId)
    .put(verifyJwtCookie, requireAdminOrSelf, validateUpdateUser, putUserId)
    .delete(verifyJwtCookie, requireAdminOrSelf, deleteUserId);

export default router;
