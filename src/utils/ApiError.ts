// Error controlado: cuando lo lanzamos, ya sabemos el status HTTP
// y el mensaje que debe ver quien consume el microservicio.
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}
