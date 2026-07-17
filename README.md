# Microservicio de Clima

Microservicio independiente que resuelve dos responsabilidades dentro de
WeatherPlan:

1. **Geocoding**: convierte nombre de ciudad -> coordenadas (lat/lon).
2. **Forecast**: dado unas coordenadas y una fecha, devuelve el clima
   esperado como texto (ej. `"Soleado, 28°C"`).

Internamente consulta la **Geocoding API** y la **Forecast API (5
dias/3 horas)** de [OpenWeather](https://openweathermap.org/api). Es el
**unico** servicio de todo el sistema que conoce la API key de OpenWeather
y que le habla directamente.

## Arquitectura (donde encaja este repo)

```
Frontend (Next.js)  -->  Backend / API principal (ciudad_clima)  -->  Microservicio de Clima  -->  OpenWeather
   puerto 3000              puerto 4000                                  puerto 5000
```

- El **Frontend** nunca llama a este microservicio ni conoce su URL.
- El **Backend** es el unico cliente de este microservicio (variable de
  entorno `MICROSERVICIO_CLIMA_URL` en el backend).
- Este microservicio es el unico cliente de OpenWeather.

Esta separacion es la que sustenta la "Arquitectura Orientada a Servicios
estrictamente desacoplada" que pide la rubrica: si OpenWeather cambia o
este microservicio se cae, el backend sigue funcionando y crea
ciudades/planes igual, solo que sin el dato de clima (ver
"Tolerancia a fallos" mas abajo).

## Endpoints

### `POST /geocode`

**Request**
```json
{
  "nombre": "Tuxtla Gutiérrez",
  "estado": "Chiapas",
  "codigoPais": "MX",
  "codigoPostal": "29000"
}
```
`nombre` y `codigoPais` son obligatorios. `codigoPais` debe ser ISO
3166-1 alfa-2 (ej. `MX`).

**Response 200**
```json
{ "lat": 16.75215, "lon": -93.11667 }
```

**Errores**: `400` (faltan campos / codigoPais invalido), `404` (ciudad
no encontrada), `502` (falla al consultar OpenWeather).

### `POST /forecast`

**Request**
```json
{ "lat": 16.75215, "lon": -93.11667, "fecha": "2026-08-01" }
```

**Response 200**
```json
{ "climaEsperado": "Soleado, 28°C" }
```

**Errores**: `400` (faltan campos, fecha con formato invalido o fuera
del rango de 5 dias que soporta el plan gratuito de OpenWeather), `502`
(falla al consultar OpenWeather).

Todas las respuestas de error tienen la forma `{ "error": "mensaje" }`.

## Tolerancia a fallos

Si este microservicio no responde a tiempo o esta caido, el **backend**
(no este repo) captura el error y crea la ciudad/plan igual, dejando el
dato de clima en `null`/pendiente. Este microservicio nunca debe tumbar
al backend.

## Requisitos

- Node.js 18+ (usa el `fetch` global de Node).
- Una API key gratuita de OpenWeather: https://home.openweathermap.org/api_keys

## Configuracion local

```bash
npm install
cp .env.example .env
# Edita .env y coloca tu OPENWEATHER_API_KEY
npm run dev
```

El servidor queda escuchando en `http://localhost:5000` (o el `PORT`
que definas).

Variables de entorno (`.env`):

| Variable              | Descripcion                                        |
|-----------------------|-----------------------------------------------------|
| `PORT`                | Puerto del microservicio (default 5000)             |
| `OPENWEATHER_API_KEY` | API key de OpenWeather                              |
| `CORS_ORIGIN`         | Origen permitido (URL del backend), o `*` en dev    |

## Probar sin el backend

```bash
curl -X POST http://localhost:5000/geocode \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Tuxtla Gutiérrez","estado":"Chiapas","codigoPais":"MX"}'

curl -X POST http://localhost:5000/forecast \
  -H "Content-Type: application/json" \
  -d '{"lat":16.75215,"lon":-93.11667,"fecha":"2026-07-20"}'
```

## Build para produccion

```bash
npm run build
npm start
```

## Stack

Node.js + Express + TypeScript. Sin base de datos (no persiste nada,
solo transforma peticiones a OpenWeather).
