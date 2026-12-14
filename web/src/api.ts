export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export async function api<T>(route: string, options: { method?: string; body?: unknown; token?: string; signal?: AbortSignal } = {}): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');
  if (options.token) headers.set('Authorization', 'Bearer ' + options.token);
  const response = await fetch('/api' + route, {
    method: options.method, headers, signal: options.signal,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  if (response.status === 204 && response.ok) return undefined as T;
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(typeof body?.message === 'string' ? body.message : 'El servicio no pudo procesar la solicitud.', response.status);
  }
  return body as T;
}

export const cop = (value: number) => new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'COP', maximumFractionDigits: 0,
}).format(value) + ' COP';

export const errorMessage = (error: unknown) => error instanceof ApiError
  ? error.message
  : 'No hay conexión con el servidor. Intenta de nuevo.';

export function todayInColombia() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Bogota', dateStyle: 'short' }).format(new Date());
}
