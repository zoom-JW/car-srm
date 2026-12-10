import { Router } from "express";
import { usersControllers, userIdControllers } from "../controllers/usersController.mjs";
import { verifyJwtCookie } from "../middlewares/jwtAuthMid.mjs";
import { validateUser, validateNumericId } from "../middlewares/validation.mjs";

const router = Router();
const { getUsers, createUser } = usersControllers;
const { getUserId, putUserId, deleteUserId } = userIdControllers;
const { validateCreateUser, validateUpdateUser } = validateUser;

router.route('/')
    .get(getUsers)
    .post(verifyJwtCookie, validateCreateUser, createUser);

router.route('/:userId')
    .all(validateNumericId('userId'))
    .get(getUserId)
    .put(verifyJwtCookie, validateUpdateUser, putUserId)
    .delete(verifyJwtCookie, deleteUserId);

export default router;
