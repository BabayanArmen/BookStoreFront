import { apiRequest, buildQueryString } from './client';
import type {
  ApiResponse,
  Author,
  AuthorQueryParams,
  CreateAuthorDto,
  UpdateAuthorDto,
} from '../types/api';

export const authorsApi = {
  list(params?: AuthorQueryParams): Promise<ApiResponse<Author[]>> {
    const qs = buildQueryString(params as Record<string, string | number | boolean | undefined>);
    return apiRequest<Author[]>(`/api/author${qs}`);
  },

  getById(id: number): Promise<ApiResponse<Author>> {
    return apiRequest<Author>(`/api/author/${id}`);
  },

  create(payload: CreateAuthorDto): Promise<ApiResponse<Author | null>> {
    return apiRequest<Author | null>('/api/author', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(payload: UpdateAuthorDto): Promise<ApiResponse<Author | null>> {
    return apiRequest<Author | null>('/api/author', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  remove(id: number): Promise<ApiResponse<unknown>> {
    return apiRequest<unknown>(`/api/author/${id}`, {
      method: 'DELETE',
    });
  },
};
