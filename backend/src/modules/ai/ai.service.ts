import { Response } from 'express';
import OpenAI from 'openai';
import { config } from '../../config';
import { prisma } from '../../db';
import { AuthRequest } from '../../types/express';
import { classifySchema } from './ai.dto';
import { AppError } from '../../middleware/errorHandler';

let aiClient: OpenAI;
if (config.aiProvider === 'deepseek') {
  aiClient = new OpenAI({
    apiKey: config.deepseekApiKey,
    baseURL: 'https://api.deepseek.com/v1',
  });
} else {
  aiClient = new OpenAI({ apiKey: config.openaiApiKey });
}

const getAiModel = () => {
  if (config.aiProvider === 'deepseek') {
    return 'deepseek-chat';
  }
  return config.openaiModel;
};

const DEFAULT_CATEGORIES = [
  '工作',
  '生活',
  '学习',
  '旅行',
  '健康',
  '财务',
  '人际关系',
  '兴趣爱好',
  '项目',
  '想法',
];

class AIService {
  async classifyContent(content: string, title?: string): Promise<{
    categories: { name: string; confidenceScore: number }[];
    suggestedTags: string[];
  }> {
    console.log('AI classifyContent called with content length:', content.length);
    console.log('AI Provider:', config.aiProvider);
    
    const apiKey = config.aiProvider === 'deepseek' ? config.deepseekApiKey : config.openaiApiKey;
    if (!apiKey) {
      console.log('No API key configured, returning default');
      return {
        categories: [{ name: '未分类', confidenceScore: 1.0 }],
        suggestedTags: [],
      };
    }

    try {
      const prompt = `请分析以下内容并给出分类建议：

标题：${title || '无标题'}
内容：${content.substring(0, 1000)}

请从以下类别中选择最合适的分类（可多选）：
${DEFAULT_CATEGORIES.join('、')}

同时给出3-5个相关标签（用逗号分隔）。

请以JSON格式返回：
{
  "categories": [{"name": "类别名", "confidenceScore": 0.0-1.0}],
  "suggestedTags": ["标签1", "标签2"]
}`;

      const response = await aiClient.chat.completions.create({
        model: getAiModel(),
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 500,
      });

      const text = response.choices[0]?.message?.content || '';

      try {
        const result = JSON.parse(text);
        return {
          categories: result.categories || [{ name: '未分类', confidenceScore: 1.0 }],
          suggestedTags: result.suggestedTags || [],
        };
      } catch {
        return {
          categories: [{ name: '未分类', confidenceScore: 1.0 }],
          suggestedTags: [],
        };
      }
    } catch (error) {
      console.error('OpenAI API error:', error);
      return {
        categories: [{ name: '未分类', confidenceScore: 1.0 }],
        suggestedTags: [],
      };
    }
  }

  async queueClassification(memoryId: string): Promise<void> {
    await prisma.aIClassificationQueue.create({
      data: {
        memoryId,
        status: 'pending',
      },
    });

    this.processQueue();
  }

  async processQueue(): Promise<void> {
    const task = await prisma.aIClassificationQueue.findFirst({
      where: { status: 'pending' },
      orderBy: { createdAt: 'asc' },
    });

    if (!task) return;

    await prisma.aIClassificationQueue.update({
      where: { id: task.id },
      data: { status: 'processing' },
    });

    try {
      const memory = await prisma.memory.findUnique({
        where: { id: task.memoryId },
        include: { categories: true },
      });

      if (!memory || memory.isDeleted) {
        await prisma.aIClassificationQueue.update({
          where: { id: task.id },
          data: { status: 'failed', errorMessage: 'Memory not found' },
        });
        return;
      }

      const result = await this.classifyContent(memory.content, memory.title || undefined);

      const userCategories = await prisma.category.findMany({
        where: { userId: memory.userId },
      });

      for (const cat of result.categories) {
        let category = userCategories.find(c => c.name === cat.name);

        if (!category) {
          category = await prisma.category.create({
            data: {
              userId: memory.userId,
              name: cat.name,
            },
          });
        }

        const existingLink = memory.categories.find(mc => mc.categoryId === category!.id);
        if (!existingLink) {
          await prisma.memoryCategory.create({
            data: {
              memoryId: memory.id,
              categoryId: category.id,
              confidenceScore: cat.confidenceScore,
              isManual: false,
            },
          });
        }
      }

      for (const tagName of result.suggestedTags) {
        const tag = await prisma.tag.upsert({
          where: { userId_name: { userId: memory.userId, name: tagName } },
          update: {},
          create: { userId: memory.userId, name: tagName },
        });

        await prisma.memoryTag.upsert({
          where: {
            memoryId_tagId: { memoryId: memory.id, tagId: tag.id },
          },
          update: {},
          create: { memoryId: memory.id, tagId: tag.id },
        });
      }

      await prisma.aIClassificationQueue.update({
        where: { id: task.id },
        data: { status: 'completed', processedAt: new Date() },
      });
    } catch (error) {
      console.error('Classification error:', error);
      await prisma.aIClassificationQueue.update({
        where: { id: task.id },
        data: {
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
          retryCount: { increment: 1 },
        },
      });
    }

    this.processQueue();
  }
}

export const aiService = new AIService();

export const classify = async (req: AuthRequest, res: Response) => {
  const parsed = classifySchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.errors[0].message, 400);
  }

  const { memoryId, content, title } = parsed.data;

  if (memoryId) {
    const memory = await prisma.memory.findFirst({
      where: { id: memoryId, userId: req.userId, isDeleted: false },
    });

    if (!memory) {
      throw new AppError('Memory not found', 404);
    }
  }

  const result = await aiService.classifyContent(content, title);

  const userCategories = await prisma.category.findMany({
    where: { userId: req.userId },
  });

  const categories = result.categories.map(c => {
    const existing = userCategories.find(uc => uc.name === c.name);
    return {
      id: existing?.id,
      name: c.name,
      confidenceScore: c.confidenceScore,
    };
  });

  res.json({
    success: true,
    data: {
      categories,
      suggestedTags: result.suggestedTags,
    },
  });
};

export const getClassificationStatus = async (req: AuthRequest, res: Response) => {
  const params = req.params as { memoryId?: string };

  const status = await prisma.aIClassificationQueue.findFirst({
    where: { memoryId: params.memoryId },
    orderBy: { createdAt: 'desc' },
  });

  if (!status) {
    return res.json({
      success: true,
      data: { status: 'not_found' },
    });
  }

  let categories: any[] = [];
  if (status.status === 'completed') {
    const memory = await prisma.memory.findUnique({
      where: { id: params.memoryId },
      include: {
        categories: { include: { category: true } },
      },
    });

    categories = memory?.categories.map(mc => ({
      id: mc.category.id,
      name: mc.category.name,
      confidenceScore: mc.confidenceScore,
    })) || [];
  }

  res.json({
    success: true,
    data: {
      status: status.status,
      categories,
      errorMessage: status.errorMessage,
    },
  });
};
