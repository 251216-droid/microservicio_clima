import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';
import type {
  CurrentRequestBody,
  CurrentResponseBody,
  CondicionClima,
  ForecastRequestBody,
  ForecastResponseBody,
  GeocodeRequestBody,
  GeocodeResponseBody,
} from '../types/clima.types';

const GEOCODE_URL = 'https://api.openweathermap.org/geo/1.0/direct';
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';
const CURRENT_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Envuelve fetch para que cualquier fallo de red hacia OpenWeather 
const fetchOpenWeather = async (url: string): Promise<any> => {
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    throw new ApiError(502, 'No se pudo contactar a OpenWeather');
  }

  if (!res.ok) {
    throw new ApiError(502, `OpenWeather respondio con status ${res.status}`);
  }

  return res.json();
};


export const geocode = async (
  data: GeocodeRequestBody,
): Promise<GeocodeResponseBody> => {
  const partes = [data.nombre, data.estado, data.codigoPais].filter(Boolean);
  const q = encodeURIComponent(partes.join(','));

  const url = `${GEOCODE_URL}?q=${q}&limit=1&appid=${env.openWeatherApiKey}`;
  const json = await fetchOpenWeather(url);

  if (!Array.isArray(json) || json.length === 0) {
    throw new ApiError(404, 'No se encontraron coordenadas para esa ciudad');
  }

  const lugar = json[0];
  return {
    lat: Number(lugar.lat.toFixed(6)),
    lon: Number(lugar.lon.toFixed(6)),
  };
};

export const forecast = async (
  data: ForecastRequestBody,
): Promise<ForecastResponseBody> => {
  const url = `${FORECAST_URL}?lat=${data.lat}&lon=${data.lon}&appid=${env.openWeatherApiKey}&units=metric&lang=es`;
  const json = await fetchOpenWeather(url);

  const bloques: any[] = json.list ?? [];
  const bloquesDelDia = bloques.filter((b: any) => b.dt_txt.startsWith(data.fecha));

  if (bloquesDelDia.length === 0) {
    throw new ApiError(
      400,
      'La fecha esta fuera del rango soportado por el forecast (proximos 5 dias)',
    );
  }

  const bloque =
    bloquesDelDia.find((b: any) => b.dt_txt.endsWith('12:00:00')) ?? bloquesDelDia[0];

  const descripcion: string = bloque.weather?.[0]?.description ?? 'Sin datos';
  const descripcionCapitalizada =
    descripcion.charAt(0).toUpperCase() + descripcion.slice(1);
  const temperatura = Math.round(bloque.main?.temp ?? 0);

  const climaEsperado = `${descripcionCapitalizada}, ${temperatura}°C`.slice(0, 50);

  return { climaEsperado };
};

const mapCondicion = (main: string): CondicionClima => {
  switch (main) {
    case 'Clear':
    case 'Rain':
    case 'Snow':
    case 'Thunderstorm':
      return main;
    case 'Drizzle':
      return 'Rain';
    default:
      return 'Clouds';
  }
};

export const currentWeather = async (
  data: CurrentRequestBody,
): Promise<CurrentResponseBody> => {
  const url = `${CURRENT_URL}?lat=${data.lat}&lon=${data.lon}&appid=${env.openWeatherApiKey}&units=metric&lang=es`;
  const json = await fetchOpenWeather(url);

  const descripcion: string = json.weather?.[0]?.description ?? 'Sin datos';
  const descripcionCapitalizada =
    descripcion.charAt(0).toUpperCase() + descripcion.slice(1);
  const main: string = json.weather?.[0]?.main ?? 'Clouds';

  return {
    temp: Math.round(json.main?.temp ?? 0),
    description: descripcionCapitalizada,
    condition: mapCondicion(main),
    humidity: Math.round(json.main?.humidity ?? 0),
  };
};