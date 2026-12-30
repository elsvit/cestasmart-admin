import { CESTASMART_API_ORIGIN } from '~/constants/config';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function envValue(viteName: string, reactName: string): string | undefined {
  const viteEnv = (import.meta as { env?: Record<string, string | undefined> }).env;
  const fromVite = viteEnv?.[viteName];
  if (fromVite) {
    return fromVite;
  }

  const nodeProcess = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return nodeProcess?.env?.[reactName];
}

export function apiOrigin(): string {
  return (envValue('VITE_CESTASMART_API_URL', 'REACT_APP_CESTASMART_API_URL') || CESTASMART_API_ORIGIN).replace(
    /\/$/,
    '',
  );
}

function apiKey(): string | undefined {
  return envValue('VITE_CESTASMART_API_KEY', 'REACT_APP_CESTASMART_API_KEY');
}

export function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

export function storageKeyFromPath(path: string): string | null {
  const clean = path.split('?')[0];
  const marker = 'cestasmart/';
  const index = clean.indexOf(marker);

  if (index === -1) {
    return null;
  }

  return clean.slice(index);
}

async function errorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as {
      message?: string | string[];
      errorMessage?: string;
    };
    if (Array.isArray(body.message)) {
      return body.message.join(', ');
    }
    if (typeof body.message === 'string' && body.message) {
      return body.message;
    }
    if (typeof body.errorMessage === 'string' && body.errorMessage) {
      return body.errorMessage;
    }
  } catch {
    // The response body is not JSON.
  }

  return response.statusText || `Request failed with status ${response.status}`;
}

type QueueJob = {
  priority: number;
  order: number;
  task: () => Promise<unknown>;
};

let nextQueueOrder = 0;
const waitingRequests: QueueJob[] = [];
let requestChain: Promise<unknown> = Promise.resolve();
let drainingRequests = false;

function runAlone<T>(task: () => Promise<T>, priority = 0): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    waitingRequests.push({
      priority,
      order: nextQueueOrder,
      task: () => task().then(resolve, reject),
    });
    nextQueueOrder += 1;
    drainRequests();
  });
}

function drainRequests(): void {
  if (drainingRequests) {
    return;
  }

  drainingRequests = true;
  requestChain = requestChain
    .catch(() => undefined)
    .then(async () => {
      try {
        while (waitingRequests.length > 0) {
          waitingRequests.sort((left, right) => right.priority - left.priority || left.order - right.order);
          const job = waitingRequests.shift();
          if (!job) {
            break;
          }
          try {
            await job.task();
          } catch {
            // The caller already received this failure. Later catalog requests still need to run.
          }
        }
      } finally {
        drainingRequests = false;
        if (waitingRequests.length > 0) {
          drainRequests();
        }
      }
    });
}

async function apiSendNow<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const key = apiKey();

  if (key) {
    headers.set('x-api-key', key);
  }

  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${apiOrigin()}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    throw new ApiError(await errorMessage(response), response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

export function apiSend<T>(path: string, init: RequestInit = {}, priority = 0): Promise<T> {
  return runAlone(() => apiSendNow<T>(path, init), priority);
}

export function apiGet<T>(path: string, priority = 0, timeoutMs = 60000): Promise<T> {
  return apiSend<T>(
    path,
    {
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    },
    priority,
  );
}

export function apiGetNow<T>(path: string, timeoutMs = 12000): Promise<T> {
  return apiSendNow<T>(path, {
    cache: 'no-store',
    signal: AbortSignal.timeout(timeoutMs),
  });
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return apiSend<T>(path, { method: 'POST', body: JSON.stringify(body) });
}

export function apiPostNow<T>(path: string, body: unknown, timeoutMs = 120000): Promise<T> {
  return apiSendNow<T>(path, {
    method: 'POST',
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
}

export function apiPut<T>(path: string, body: unknown): Promise<T> {
  return apiSend<T>(path, { method: 'PUT', body: JSON.stringify(body) });
}

export function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return apiSend<T>(path, { method: 'PATCH', body: JSON.stringify(body) });
}

export function apiDelete(path: string): Promise<void> {
  return apiSend<void>(path, { method: 'DELETE' });
}

export function apiUpload(file: File, kind: string): Promise<{ path: string; url: string }> {
  const body = new FormData();
  body.append('file', file);

  return apiSend<{ path: string; url: string }>(`/api/uploads?kind=${encodeURIComponent(kind)}`, {
    method: 'POST',
    body,
  });
}
