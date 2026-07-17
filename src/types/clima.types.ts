// Estos tipos reflejan EXACTAMENTE el contrato acordado con el backend
// (CONTRATO_MICROSERVICIO_CLIMA.md). Si algo cambia aqui, debe cambiar
// tambien en src/lib/climaMicroservicio.ts del repo backend.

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
