import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMemories } from '../hooks/useMemories';
import toast from 'react-hot-toast';

export default function MemoryEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentMemory, fetchMemory, createMemory, editMemory, categories } = useMemories();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [contentType, setContentType] = useState<'text' | 'markdown' | 'html'>('text');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [tagNames, setTagNames] = useState<string[]>([]);
  const [autoClassify, setAutoClassify] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  const isEditing = Boolean(id);

  useEffect(() => {
    if (isEditing && id) {
      fetchMemory(id);
    }
  }, [isEditing, id, fetchMemory]);

  useEffect(() => {
    if (isEditing && currentMemory) {
      setTitle(currentMemory.title || '');
      setContent(currentMemory.content);
      setContentType(currentMemory.contentType as 'text' | 'markdown' | 'html');
      setSelectedCategories(currentMemory.categories.map(c => c.id));
      setTagNames(currentMemory.tags.map(t => t.name));
    }
  }, [isEditing, currentMemory]);

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tagNames.includes(trimmedTag)) {
      setTagNames([...tagNames, trimmedTag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTagNames(tagNames.filter(t => t !== tag));
  };

  const handleVoiceRecord = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      toast.error('您的浏览器不支持语音识别功能');
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'zh-CN';

    recognition.onstart = () => {
      setIsRecording(true);
      toast.success('开始语音输入...');
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      
      if (finalTranscript) {
        setContent(prev => prev + finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsRecording(false);
      if (event.error !== 'aborted') {
        toast.error('语音识别出错');
      }
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    try {
      recognition.start();
    } catch (error) {
      console.error('Failed to start recognition:', error);
      toast.error('启动语音识别失败');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.error('请输入内容');
      return;
    }

    setIsSaving(true);

    try {
      const data = {
        title: title.trim() || undefined,
        content: content.trim(),
        contentType,
        categoryIds: selectedCategories.length > 0 ? selectedCategories : undefined,
        tagNames: tagNames.length > 0 ? tagNames : undefined,
        autoClassify,
      };

      let result;
      if (isEditing && id) {
        result = await editMemory(id, data);
        if (result) {
          navigate(`/memories/${id}`);
        }
      } else {
        result = await createMemory(data);
        if (result) {
          navigate(`/memories/${result.id}`);
        }
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleCategory = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(cid => cid !== categoryId)
        : [...prev, categoryId]
    );
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <button
            onClick={() => navigate(isEditing ? `/memories/${id}` : '/memories')}
            className="text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            ← 取消
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditing ? '编辑记忆' : '新建记忆'}
          </h1>
        </div>
        <button
          onClick={handleSubmit}
          disabled={isSaving}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50"
        >
          {isSaving ? '保存中...' : '保存'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-4">
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              标题（可选）
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="给这条记忆起个标题..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="content" className="block text-sm font-medium text-gray-700">
                内容
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value as 'text' | 'markdown' | 'html')}
                  className="px-2 py-1 border border-gray-300 rounded text-sm"
                >
                  <option value="text">纯文本</option>
                  <option value="markdown">Markdown</option>
                </select>
                <button
                  type="button"
                  onClick={handleVoiceRecord}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    isRecording
                      ? 'bg-red-500 text-white animate-pulse'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {isRecording ? '🔴 录音中...' : '🎤 语音输入'}
                </button>
              </div>
            </div>
            <textarea
              id="content"
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={12}
              placeholder="记录此刻的想法、经历...（支持语音输入）"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="autoClassify"
              checked={autoClassify}
              onChange={(e) => setAutoClassify(e.target.checked)}
              className="h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="autoClassify" className="ml-2 block text-sm text-gray-700">
              启用AI自动分类
            </label>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-900 mb-4">分类</h3>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleToggleCategory(cat.id)}
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  selectedCategories.includes(cat.id)
                    ? 'ring-2 ring-offset-1'
                    : 'hover:opacity-80'
                }`}
                style={{
                  backgroundColor: `${cat.color}20`,
                  color: cat.color,
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-900 mb-4">标签</h3>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="输入标签后按Enter添加"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 text-sm"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
            >
              添加
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tagNames.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-1 rounded text-sm font-medium bg-gray-100 text-gray-700"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-1 text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
