import { useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from './useStore';
import { setCredentials, logout, setLoading } from '../store/authSlice';
import { authApi, LoginData, RegisterData } from '../api/auth.api';

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, isLoading } = useAppSelector(state => state.auth);

  const login = useCallback(async (data: LoginData) => {
    dispatch(setLoading(true));
    try {
      const response = await authApi.login(data);
      dispatch(setCredentials({
        user: response.data.data.user,
        token: response.data.data.token,
      }));
      toast.success('登录成功！');
      return true;
    } catch (error: any) {
      const message = error.response?.data?.error || '登录失败';
      toast.error(message);
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const register = useCallback(async (data: RegisterData) => {
    dispatch(setLoading(true));
    try {
      const response = await authApi.register(data);
      dispatch(setCredentials({
        user: response.data.data.user,
        token: response.data.data.token,
      }));
      toast.success('注册成功！');
      return true;
    } catch (error: any) {
      const message = error.response?.data?.error || '注册失败';
      toast.error(message);
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const handleLogout = useCallback(() => {
    dispatch(logout());
    toast.success('已退出登录');
  }, [dispatch]);

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout: handleLogout,
  };
};
