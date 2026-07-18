import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import * as openWeather from '../services/openweather.service';
import type { GeocodeRequestBody, ForecastRequestBody, CurrentRequestBody } from '../types/clima.types';

const ISO_PAIS_REGEX = /^[A-Za-z]{2}$/;
const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const postGeocode = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body as Partial<GeocodeRequestBody>;

    if (!body.nombre || typeof body.nombre !== 'string') {
      throw new ApiError(400, 'El campo "nombre" es obligatorio');
    }
    if (!body.codigoPais || typeof body.codigoPais !== 'string') {
      throw new ApiError(400, 'El campo "codigoPais" es obligatorio');
    }
    if (!ISO_PAIS_REGEX.test(body.codigoPais)) {
      throw new ApiError(400, 'El campo "codigoPais" debe ser un codigo ISO 3166-1 alfa-2, ej. "MX"');
    }

    const resultado = await openWeather.geocode({
      nombre: body.nombre,
      estado: body.estado,
      codigoPais: body.codigoPais.toUpperCase(),
      codigoPostal: body.codigoPostal,
    });

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

export const postForecast = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body as Partial<ForecastRequestBody>;

    if (typeof body.lat !== 'number' || typeof body.lon !== 'number') {
      throw new ApiError(400, 'Los campos "lat" y "lon" son obligatorios y deben ser numericos');
    }
    if (!body.fecha || typeof body.fecha !== 'string' || !FECHA_REGEX.test(body.fecha)) {
      throw new ApiError(400, 'El campo "fecha" es obligatorio y debe tener formato YYYY-MM-DD');
    }

    const resultado = await openWeather.forecast({
      lat: body.lat,
      lon: body.lon,
      fecha: body.fecha,
    });

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

export const postCurrent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body as Partial<CurrentRequestBody>;

    if (typeof body.lat !== 'number' || typeof body.lon !== 'number') {
      throw new ApiError(400, 'Los campos "lat" y "lon" son obligatorios y deben ser numericos');
    }

    const resultado = await openWeather.currentWeather({ lat: body.lat, lon: body.lon });
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};