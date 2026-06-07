import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchApi, SearchResult } from '../api/search.api';
import { useDebounce } from '../hooks/useDebounce';
import toast from 'react-hot-toast';

export default function Search() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const debouncedQuery = useDebounce(query, 300);

  const handleSearch = useCallback(async (searchQuery: string, page: number = 1) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await searchApi.search({
        query: searchQuery,
        page,
        limit: 20,
      });
      setResults(response.data.data.results);
      setPagination(response.data.data.pagination);
      setHasSearched(true);
    } catch (error: any) {
      toast.error(error.response?.data?.error || '搜索失败');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    if (debouncedQuery !== value) {
      setResults([]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query, 1);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">搜索记忆</h1>

        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={query}
            onChange={handleQueryChange}
            placeholder="输入关键词搜索记忆..."
            className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-lg"
          />
          <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl">
            🔍
          </span>
        </form>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
          <p className="mt-2 text-gray-500">搜索中...</p>
        </div>
      ) : hasSearched ? (
        <>
          {results.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <span className="text-6xl">🔍</span>
              <p className="mt-4 text-gray-500">没有找到相关记忆</p>
              <p className="text-sm text-gray-400 mt-2">尝试使用不同的关键词</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-600 mb-4">
                找到 {pagination?.totalCount || 0} 条结果
              </p>

              <div className="space-y-4">
                {results.map((result) => (
                  <div
                    key={result.id}
                    onClick={() => navigate(`/memories/${result.id}`)}
                    className="bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-md transition-shadow"
                  >
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {result.title || '无标题'}
                    </h3>

                    <div
                      className="text-sm text-gray-600 mb-4 line-clamp-3"
                      dangerouslySetInnerHTML={{ __html: result.contentHighlight }}
                    />

                    <div className="flex flex-wrap gap-2 mb-2">
                      {result.categories.slice(0, 3).map((cat) => (
                        <span
                          key={cat.id}
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                          style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                        >
                          {cat.name}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>
                        {new Date(result.createdAt).toLocaleDateString('zh-CN')}
                      </span>
                      <span className="text-gray-400">
                        相关度: {Math.round(result.relevanceScore * 100)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <div className="mt-6 flex justify-center items-center space-x-2">
                  <button
                    onClick={() => handleSearch(query, pagination.currentPage - 1)}
                    disabled={!pagination.hasPrev}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    上一页
                  </button>
                  <span className="text-sm text-gray-600">
                    第 {pagination.currentPage} / {pagination.totalPages} 页
                  </span>
                  <button
                    onClick={() => handleSearch(query, pagination.currentPage + 1)}
                    disabled={!pagination.hasNext}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    下一页
                  </button>
                </div>
              )}
            </>
          )}
        </>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <span className="text-6xl">💡</span>
          <p className="mt-4 text-gray-500">输入关键词开始搜索</p>
          <p className="text-sm text-gray-400 mt-2">支持标题和内容的全文搜索</p>
        </div>
      )}
    </div>
  );
}
