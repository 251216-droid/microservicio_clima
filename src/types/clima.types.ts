
export interface GeocodeRequestBody {
  nombre: string;
  estado?: string;
  codigoPais: string;
  codigoPostal?: string;
}

export interface GeocodeResponseBody {
  lat: number;
  lon: number;
}

export interface ForecastRequestBody {
  lat: number;
  lon: number;
  fecha: string; // YYYY-MM-DD
}

export interface ForecastResponseBody {
  climaEsperado: string;
}

export interface ErrorResponseBody {
  error: string;
}

export interface CurrentRequestBody {
  lat: number;
  lon: number;
}

export type CondicionClima = 'Clear' | 'Rain' | 'Clouds' | 'Snow' | 'Thunderstorm';

export interface CurrentResponseBody {
  temp: number;
  description: string;
  condition: CondicionClima;
  humidity: number;
}