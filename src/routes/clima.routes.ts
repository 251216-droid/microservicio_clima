import { Router } from 'express';
import { postForecast, postGeocode } from '../controllers/clima.controller';

export const climaRouter = Router();

climaRouter.post('/geocode', postGeocode);
climaRouter.post('/forecast', postForecast);
