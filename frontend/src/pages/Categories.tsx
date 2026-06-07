import { useEffect, useState } from 'react';
import { useMemories } from '../hooks/useMemories';

export default function Categories() {
  const { categories, fetchCategories } = useMemories();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCategories = async () => {
      setIsLoading(true);
      await fetchCategories();
      setIsLoading(false);
    };
    loadCategories();
  }, [fetchCategories]);

  const renderCategory = (category: any, level: number = 0) => {
    const paddingLeft = level * 24;

    return (
      <div key={category.id} className="py-3" style={{ paddingLeft }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: category.color }}
            />
            <span className="font-medium text-gray-900">{category.name}</span>
            {category.description && (
              <span className="text-sm text-gray-500">- {category.description}</span>
            )}
          </div>
          <span className="text-sm text-gray-500">
            {category.memoryCount || 0} 条记忆
          </span>
        </div>

        {category.children && category.children.length > 0 && (
          <div className="mt-2 pl-7 border-l-2 border-gray-100">
            {category.children.map((child: any) => renderCategory(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">分类管理</h1>
        <p className="text-gray-600 mt-1">管理和组织你的记忆分类</p>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">我的分类</h2>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
            <p className="mt-2 text-gray-500">加载中...</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-6xl">📁</span>
            <p className="mt-4 text-gray-500">还没有分类</p>
            <p className="text-sm text-gray-400 mt-2">
              创建记忆时可以为记忆添加分类
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 px-6">
            {categories.map((category) => renderCategory(category))}
          </div>
        )}
      </div>

      <div className="mt-8 bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-medium text-blue-900 mb-2">💡 提示</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• 分类帮助你更好地组织记忆</li>
          <li>• AI会自动为新记忆推荐合适的分类</li>
          <li>• 你也可以手动选择分类</li>
        </ul>
      </div>
    </div>
  );
}
