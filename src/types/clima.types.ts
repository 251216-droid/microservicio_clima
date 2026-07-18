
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
