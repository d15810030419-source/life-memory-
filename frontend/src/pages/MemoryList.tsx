import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMemories } from '../hooks/useMemories';
import { useDebounce } from '../hooks/useDebounce';

export default function MemoryList() {
  const navigate = useNavigate();
  const { memories, pagination, fetchMemories, deleteMemory, categories, isLoading } = useMemories();
  const [page, setPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const debouncedCategory = useDebounce(selectedCategory, 300);

  useEffect(() => {
    fetchMemories({
      page,
      limit: 20,
      categoryId: debouncedCategory || undefined,
    });
  }, [page, debouncedCategory, fetchMemories]);

  const handleDelete = async (id: string) => {
    if (window.confirm('确定要删除这条记忆吗？')) {
      await deleteMemory(id);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">我的记忆</h1>
        <Link
          to="/memories/new"
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          + 新建记忆
        </Link>
      </div>

      <div className="mb-4 flex items-center space-x-4">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="">全部分类</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
          <p className="mt-2 text-gray-500">加载中...</p>
        </div>
      ) : memories.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <span className="text-6xl">📝</span>
          <p className="mt-4 text-gray-500">还没有记忆</p>
          <Link
            to="/memories/new"
            className="mt-4 inline-block text-primary-600 hover:text-primary-500"
          >
            创建第一个记忆 →
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="divide-y divide-gray-200">
              {memories.map((memory) => (
                <div
                  key={memory.id}
                  className="px-6 py-4 hover:bg-gray-50 cursor-pointer"
                  onClick={() => navigate(`/memories/${memory.id}`)}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {memory.title || '无标题'}
                      </p>
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                        {memory.content.substring(0, 150)}...
                      </p>
                    </div>
                    <div className="ml-4 flex flex-col items-end">
                      <div className="flex flex-wrap gap-1 justify-end">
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
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/memories/${memory.id}/edit`);
                          }}
                          className="text-xs text-gray-500 hover:text-primary-600"
                        >
                          编辑
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(memory.id);
                          }}
                          className="text-xs text-gray-500 hover:text-red-600"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-2">
                    {memory.tags.slice(0, 5).map((tag) => (
                      <span
                        key={tag.id}
                        className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700"
                      >
                        #{tag.name}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(memory.createdAt).toLocaleDateString('zh-CN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-6 flex justify-center items-center space-x-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={!pagination.hasPrev}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                上一页
              </button>
              <span className="text-sm text-gray-600">
                第 {pagination.currentPage} / {pagination.totalPages} 页
              </span>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={!pagination.hasNext}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                下一页
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
