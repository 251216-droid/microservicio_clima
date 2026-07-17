import 'dotenv/config';

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Falta la variable de entorno ${name}. Revisa tu archivo .env (usa .env.example como base).`,
    );
  }
  return value;
};

export const env = {
  port: Number(process.env.PORT ?? 5000),
  openWeatherApiKey: required('OPENWEATHER_API_KEY'),
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
};
