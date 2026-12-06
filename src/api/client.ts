import type { ApiResponse } from '../types/api';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function buildQueryString(params?: Record<string, string | number | boolean | undefined | null>): string {
  if (!params) return '';
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  }
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const rawText = await response.text();
  let parsed: unknown = null;

  if (rawText.trim()) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      if (!response.ok) {
        throw new ApiError(rawText || `Request failed with status ${response.status}`, response.status);
      }
      throw new ApiError('Server returned invalid JSON.', response.status);
    }
  }

  if (!response.ok) {
    const maybeEnvelope = parsed as Partial<ApiResponse<T>> | null;
    const message =
      maybeEnvelope?.errorMessage ||
      (parsed as { title?: string; message?: string } | null)?.title ||
      (parsed as { message?: string } | null)?.message ||
      `HTTP ${response.status} ${response.statusText}`;
    throw new ApiError(message, response.status);
  }

  if (!parsed) {
    return {
      data: undefined as T,
      isSuccess: true,
      status: response.status,
      errorMessage: null,
      pageInfo: null,
    };
  }

  const envelope = parsed as ApiResponse<T>;
  if (typeof envelope.isSuccess === 'boolean' && !envelope.isSuccess) {
    throw new ApiError(envelope.errorMessage || 'API operation failed.', envelope.status || response.status);
  }

  return envelope;
}
