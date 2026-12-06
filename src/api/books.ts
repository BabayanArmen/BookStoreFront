import { apiRequest, buildQueryString } from './client';
import type {
  ApiResponse,
  Book,
  BookQueryParams,
  CreateBookDto,
  UpdateBookDto,
} from '../types/api';

export const booksApi = {
  list(params?: BookQueryParams): Promise<ApiResponse<Book[]>> {
    const qs = buildQueryString(params as Record<string, string | number | boolean | undefined>);
    return apiRequest<Book[]>(`/api/book${qs}`);
  },

  getById(id: number): Promise<ApiResponse<Book>> {
    return apiRequest<Book>(`/api/book/${id}`);
  },

  create(payload: CreateBookDto): Promise<ApiResponse<Book | null>> {
    return apiRequest<Book | null>('/api/book', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(payload: UpdateBookDto): Promise<ApiResponse<Book | null>> {
    return apiRequest<Book | null>('/api/book', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  remove(id: number): Promise<ApiResponse<unknown>> {
    return apiRequest<unknown>(`/api/book/${id}`, {
      method: 'DELETE',
    });
  },
};
