import { articles } from '../data/data.mjs';
import { createCollectionModel } from './baseModel.mjs';

export const articleModel = createCollectionModel(articles);
