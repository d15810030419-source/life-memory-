import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMemories } from '../hooks/useMemories';

export default function MemoryDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentMemory, fetchMemory, deleteMemory, isLoading } = useMemories();

  useEffect(() => {
    if (id) {
      fetchMemory(id);
    }
  }, [id, fetchMemory]);

  const handleDelete = async () => {
    if (window.confirm('确定要删除这条记忆吗？此操作不可撤销。')) {
      const success = await deleteMemory(id!);
      if (success) {
        navigate('/memories');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
        <p className="mt-2 text-gray-500">加载中...</p>
      </div>
    );
  }

  if (!currentMemory) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <span className="text-6xl">🔍</span>
        <p className="mt-4 text-gray-500">记忆不存在或已被删除</p>
        <button
          onClick={() => navigate('/memories')}
          className="mt-4 text-primary-600 hover:text-primary-500"
        >
          返回列表 →
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 flex justify-between items-start">
        <div>
          <button
            onClick={() => navigate('/memories')}
            className="text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            ← 返回列表
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {currentMemory.title || '无标题'}
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/memories/${id}/edit`)}
            className="px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            编辑
          </button>
          <button
            onClick={handleDelete}
            className="px-3 py-1.5 border border-red-300 rounded-md text-sm font-medium text-red-700 hover:bg-red-50"
          >
            删除
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex flex-wrap gap-2 mb-4">
          {currentMemory.categories.map((cat) => (
            <span
              key={cat.id}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
              style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
            >
              {cat.name}
            </span>
          ))}
        </div>

        <div className="prose max-w-none">
          <p className="whitespace-pre-wrap text-gray-800 leading-relaxed">
            {currentMemory.content}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-gray-200">
          {currentMemory.tags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center px-2 py-1 rounded text-sm font-medium bg-gray-100 text-gray-700"
            >
              #{tag.name}
            </span>
          ))}
        </div>
      </div>

      <div className="text-sm text-gray-500">
        <p>
          创建于：{new Date(currentMemory.createdAt).toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
        {currentMemory.updatedAt !== currentMemory.createdAt && (
          <p>
            更新于：{new Date(currentMemory.updatedAt).toLocaleDateString('zh-CN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        )}
      </div>
    </div>
  );
}
