import api from './client';

export interface Memory {
  id: string;
  title?: string;
  content: string;
  contentType: string;
  categories: Category[];
  tags: Tag[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  description?: string;
  confidenceScore?: number;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Pagination {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface CreateMemoryData {
  title?: string;
  content: string;
  contentType?: 'text' | 'markdown' | 'html';
  categoryIds?: string[];
  tagNames?: string[];
  autoClassify?: boolean;
}

export interface UpdateMemoryData {
  title?: string;
  content?: string;
  contentType?: 'text' | 'markdown' | 'html';
  categoryIds?: string[];
  tagNames?: string[];
}

export const memoriesApi = {
  getAll: (params?: {
    page?: number;
    limit?: number;
    categoryId?: string;
    tagId?: string;
    startDate?: string;
    endDate?: string;
    sort?: string;
    order?: string;
  }) => api.get<{ success: boolean; data: { memories: Memory[]; pagination: Pagination } }>('/memories', { params }),

  getOne: (id: string) => api.get<{ success: boolean; data: Memory }>(`/memories/${id}`),

  create: (data: CreateMemoryData) => api.post<{ success: boolean; data: Memory }>('/memories', data),

  update: (id: string, data: UpdateMemoryData) => api.put<{ success: boolean; data: Memory }>(`/memories/${id}`, data),

  delete: (id: string) => api.delete<{ success: boolean }>(`/memories/${id}`),

  getCategories: () => api.get<{ success: boolean; data: { categories: Category[] } }>('/categories'),

  getTags: () => api.get<{ success: boolean; data: { tags: Tag[] } }>('/tags'),

  getOnThisDay: () => api.get<{ success: boolean; data: { years: number[]; memoriesByYear: Record<number, Memory[]>; dayOfYear: number } }>('/memories/on-this-day'),
};
