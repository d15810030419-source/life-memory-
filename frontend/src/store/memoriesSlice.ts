import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Category {
  id: string;
  name: string;
  color: string;
  description?: string;
  parentId?: string;
  level: number;
  memoryCount: number;
  children?: Category[];
  confidenceScore?: number;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  memoryCount?: number;
}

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

export interface Pagination {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface MemoriesState {
  memories: Memory[];
  currentMemory: Memory | null;
  pagination: Pagination | null;
  categories: Category[];
  tags: Tag[];
  isLoading: boolean;
}

const initialState: MemoriesState = {
  memories: [],
  currentMemory: null,
  pagination: null,
  categories: [],
  tags: [],
  isLoading: false,
};

const memoriesSlice = createSlice({
  name: 'memories',
  initialState,
  reducers: {
    setMemories: (state, action: PayloadAction<{ memories: Memory[]; pagination: Pagination }>) => {
      state.memories = action.payload.memories;
      state.pagination = action.payload.pagination;
    },
    setCurrentMemory: (state, action: PayloadAction<Memory | null>) => {
      state.currentMemory = action.payload;
    },
    setCategories: (state, action: PayloadAction<Category[]>) => {
      state.categories = action.payload;
    },
    setTags: (state, action: PayloadAction<Tag[]>) => {
      state.tags = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    addMemory: (state, action: PayloadAction<Memory>) => {
      state.memories.unshift(action.payload);
    },
    updateMemory: (state, action: PayloadAction<Memory>) => {
      const index = state.memories.findIndex(m => m.id === action.payload.id);
      if (index !== -1) {
        state.memories[index] = action.payload;
      }
      if (state.currentMemory?.id === action.payload.id) {
        state.currentMemory = action.payload;
      }
    },
    removeMemory: (state, action: PayloadAction<string>) => {
      state.memories = state.memories.filter(m => m.id !== action.payload);
      if (state.currentMemory?.id === action.payload) {
        state.currentMemory = null;
      }
    },
  },
});

export const {
  setMemories,
  setCurrentMemory,
  setCategories,
  setTags,
  setLoading,
  addMemory,
  updateMemory,
  removeMemory,
} = memoriesSlice.actions;

export default memoriesSlice.reducer;
