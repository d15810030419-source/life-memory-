import { useCallback, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from './useStore';
import {
  setMemories,
  setCurrentMemory,
  setCategories,
  setTags,
  setLoading,
  addMemory,
  updateMemory,
  removeMemory,
  Memory,
  Category,
} from '../store/memoriesSlice';
import {
  memoriesApi,
  CreateMemoryData,
  UpdateMemoryData,
} from '../api/memories.api';

export const useMemories = () => {
  const dispatch = useAppDispatch();
  const { memories, currentMemory, pagination, categories, tags, isLoading } =
    useAppSelector(state => state.memories);

  const fetchMemories = useCallback(async (params?: {
    page?: number;
    limit?: number;
    categoryId?: string;
    tagId?: string;
  }) => {
    dispatch(setLoading(true));
    try {
      const response = await memoriesApi.getAll(params);
      const data = response.data.data;
      dispatch(setMemories({
        memories: data.memories as Memory[],
        pagination: data.pagination,
      }));
    } catch (error: any) {
      toast.error(error.response?.data?.error || '获取记忆列表失败');
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const fetchMemory = useCallback(async (id: string) => {
    dispatch(setLoading(true));
    try {
      const response = await memoriesApi.getOne(id);
      dispatch(setCurrentMemory(response.data.data as Memory));
      return response.data.data;
    } catch (error: any) {
      toast.error(error.response?.data?.error || '获取记忆详情失败');
      return null;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const createMemory = useCallback(async (data: CreateMemoryData) => {
    dispatch(setLoading(true));
    try {
      const response = await memoriesApi.create(data);
      dispatch(addMemory(response.data.data as Memory));
      toast.success('记忆创建成功！');
      return response.data.data;
    } catch (error: any) {
      toast.error(error.response?.data?.error || '创建记忆失败');
      return null;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const editMemory = useCallback(async (id: string, data: UpdateMemoryData) => {
    dispatch(setLoading(true));
    try {
      const response = await memoriesApi.update(id, data);
      dispatch(updateMemory(response.data.data as Memory));
      toast.success('记忆更新成功！');
      return response.data.data;
    } catch (error: any) {
      toast.error(error.response?.data?.error || '更新记忆失败');
      return null;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const deleteMemory = useCallback(async (id: string) => {
    dispatch(setLoading(true));
    try {
      await memoriesApi.delete(id);
      dispatch(removeMemory(id));
      toast.success('记忆已删除');
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.error || '删除记忆失败');
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await memoriesApi.getCategories();
      dispatch(setCategories(response.data.data.categories as Category[]));
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  }, [dispatch]);

  const fetchTags = useCallback(async () => {
    try {
      const response = await memoriesApi.getTags();
      dispatch(setTags(response.data.data.tags));
    } catch (error) {
      console.error('Failed to fetch tags:', error);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchCategories();
    fetchTags();
  }, [fetchCategories, fetchTags]);

  return {
    memories,
    currentMemory,
    pagination,
    categories,
    tags,
    isLoading,
    fetchMemories,
    fetchMemory,
    createMemory,
    editMemory,
    deleteMemory,
    fetchCategories,
    fetchTags,
  };
};
