import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';

export default function Settings() {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportJson = async () => {
    setIsExporting(true);
    try {
      const response = await api.get('/user/export/json', {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `life-memory-export-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('数据导出成功！');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('导出失败，请重试');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const response = await api.get('/user/export/csv', {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `life-memory-export-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('CSV 导出成功！');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('导出失败，请重试');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">设置</h1>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">数据导出</h2>
          <p className="text-sm text-gray-500 mt-1">导出您的所有记忆数据，您可以随时备份和管理自己的数据</p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                  <span className="text-2xl">📦</span>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">JSON 格式</h3>
                  <p className="text-sm text-gray-500">完整数据备份，包含所有信息</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                导出为 JSON 文件，包含完整的记忆、分类、标签数据。适合完整备份或迁移到其他系统。
              </p>
              <button
                onClick={handleExportJson}
                disabled={isExporting}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {isExporting ? '导出中...' : '导出 JSON'}
              </button>
            </div>

            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                  <span className="text-2xl">📊</span>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">CSV 格式</h3>
                  <p className="text-sm text-gray-500">表格数据，便于查看和分析</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                导出为 CSV 文件，可以用 Excel 或 Google Sheets 打开。适合查看和分析记忆数据。
              </p>
              <button
                onClick={handleExportCsv}
                disabled={isExporting}
                className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                {isExporting ? '导出中...' : '导出 CSV'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">数据安全</h2>
        </div>
        <div className="p-6">
          <ul className="space-y-3 text-sm text-gray-600">
            <li className="flex items-start">
              <span className="mr-2">✓</span>
              <span>您的数据仅存储在本地服务器，不会被第三方访问</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">✓</span>
              <span>您可以随时导出所有数据，确保数据主权</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">✓</span>
              <span>删除账号后，所有相关数据将被永久清除</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-yellow-800 mb-2">💡 提示</h3>
        <p className="text-sm text-yellow-700">
          定期导出您的数据是个好习惯，可以防止意外数据丢失。您可以将导出的文件保存在云盘或外部硬盘中。
        </p>
      </div>
    </div>
  );
}
