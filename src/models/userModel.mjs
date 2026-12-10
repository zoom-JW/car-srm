import { users } from '../data/data.mjs';
import { createCollectionModel } from './baseModel.mjs';

export const userModel = createCollectionModel(users);
