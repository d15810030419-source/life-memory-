import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useMemories } from '../hooks/useMemories';
import { memoriesApi, Memory } from '../api/memories.api';

export default function Dashboard() {
  const { user } = useAuth();
  const { memories, categories, fetchMemories, pagination } = useMemories();
  const [onThisDayData, setOnThisDayData] = useState<{
    years: number[];
    memoriesByYear: Record<number, Memory[]>;
  } | null>(null);
  const today = new Date();
  const todayStr = `${today.getMonth() + 1}月${today.getDate()}日`;

  useEffect(() => {
    fetchMemories({ limit: 5 });
    fetchOnThisDay();
  }, [fetchMemories]);

  const fetchOnThisDay = async () => {
    try {
      const response = await memoriesApi.getOnThisDay();
      if (response.data.data.years.length > 0) {
        setOnThisDayData(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch on this day:', error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          你好，{user?.username}！👋
        </h1>
        <p className="text-gray-600 mt-1">
          欢迎回到你的记忆管理系统
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                <span className="text-2xl">📚</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">总记忆数</p>
              <p className="text-2xl font-bold text-gray-900">{pagination?.totalCount || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <span className="text-2xl">📁</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">分类数</p>
              <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                <span className="text-2xl">🤖</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">AI已分类</p>
              <p className="text-2xl font-bold text-gray-900">-</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900">最近的记忆</h2>
            <Link
              to="/memories"
              className="text-sm text-primary-600 hover:text-primary-500"
            >
              查看全部 →
            </Link>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {memories.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <span className="text-5xl">📝</span>
              <p className="mt-4 text-gray-500">还没有记忆，开始记录吧！</p>
              <Link
                to="/memories/new"
                className="mt-4 inline-block text-primary-600 hover:text-primary-500"
              >
                创建第一个记忆 →
              </Link>
            </div>
          ) : (
            memories.slice(0, 5).map((memory) => (
              <Link
                key={memory.id}
                to={`/memories/${memory.id}`}
                className="block px-6 py-4 hover:bg-gray-50"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {memory.title || '无标题'}
                    </p>
                    <p className="text-sm text-gray-500 truncate mt-1">
                      {memory.content.substring(0, 100)}...
                    </p>
                  </div>
                  <div className="ml-4 flex flex-wrap gap-1">
                    {memory.categories.slice(0, 2).map((cat) => (
                      <span
                        key={cat.id}
                        className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                        style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                      >
                        {cat.name}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  {new Date(memory.createdAt).toLocaleDateString('zh-CN')}
                </p>
              </Link>
            ))
          )}
        </div>
      </div>

      {onThisDayData && onThisDayData.years.length > 0 && (
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg shadow">
          <div className="px-6 py-4 border-b border-amber-200">
            <div className="flex items-center">
              <span className="text-2xl mr-2">📅</span>
              <h2 className="text-lg font-medium text-gray-900">那年今日 - {todayStr}</h2>
            </div>
          </div>
          <div className="p-6">
            {onThisDayData.years.map((year) => (
              <div key={year} className="mb-6 last:mb-0">
                <h3 className="text-lg font-bold text-amber-600 mb-3">
                  {year}年 ({today.getFullYear() - year}年前)
                </h3>
                <div className="space-y-3">
                  {onThisDayData.memoriesByYear[year]?.map((memory) => (
                    <Link
                      key={memory.id}
                      to={`/memories/${memory.id}`}
                      className="block bg-white rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <p className="text-sm font-medium text-gray-900">
                        {memory.title || '无标题'}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {memory.content}...
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {memory.categories.slice(0, 3).map((cat) => (
                          <span
                            key={cat.id}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                            style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                          >
                            {cat.name}
                          </span>
                        ))}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg shadow p-6 text-white">
        <h3 className="text-lg font-medium mb-2">快速记录</h3>
        <p className="text-primary-100 mb-4">捕捉此刻的想法或经历</p>
        <Link
          to="/memories/new"
          className="inline-flex items-center px-4 py-2 border border-white rounded-md shadow-sm text-sm font-medium text-primary-600 bg-white hover:bg-gray-50"
        >
          + 新建记忆
        </Link>
      </div>
    </div>
  );
}
