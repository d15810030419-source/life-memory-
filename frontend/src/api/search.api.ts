import api from './client';

export interface SearchResult {
  id: string;
  title?: string;
  contentHighlight: string;
  categories: { id: string; name: string; color: string }[];
  tags: { id: string; name: string; color: string }[];
  createdAt: string;
  relevanceScore: number;
}

export interface SearchData {
  query: string;
  filters?: {
    categoryIds?: string[];
    tagIds?: string[];
    dateRange?: {
      start?: string;
      end?: string;
    };
  };
  highlight?: boolean;
  page?: number;
  limit?: number;
}

export interface Pagination {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export const searchApi = {
  search: (data: SearchData) => api.post<{
    success: boolean;
    data: {
      results: SearchResult[];
      pagination: Pagination;
      suggestions: string[];
    };
  }>('/search', data),

  getSuggestions: (q: string) => api.get<{ success: boolean; data: { suggestions: string[] } }>('/search/suggestions', {
    params: { q },
  }),
};
