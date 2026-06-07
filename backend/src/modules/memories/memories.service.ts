import { Response } from 'express';
import { prisma } from '../../db';
import { AuthRequest } from '../../types/express';
import { createMemorySchema, updateMemorySchema } from './memories.dto';
import { AppError } from '../../middleware/errorHandler';
import { aiService } from '../ai/ai.service';

export const createMemory = async (req: AuthRequest, res: Response) => {
  const parsed = createMemorySchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.errors[0].message, 400);
  }

  const { title, content, contentType, categoryIds, tagNames, autoClassify } = parsed.data;
  console.log('Create memory called:', { autoClassify, hasCategoryIds: !!categoryIds?.length });

  const memory = await prisma.memory.create({
    data: {
      userId: req.userId!,
      title,
      content,
      contentType,
      categories: categoryIds ? {
        create: categoryIds.map(id => ({
          categoryId: id,
          isManual: true,
        })),
      } : undefined,
      tags: tagNames ? {
        create: await Promise.all(tagNames.map(async (name) => {
          const tag = await prisma.tag.upsert({
            where: { userId_name: { userId: req.userId!, name } },
            update: {},
            create: { userId: req.userId!, name },
          });
          return { tagId: tag.id };
        })),
      } : undefined,
    },
    include: {
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
    },
  });

  if (autoClassify && !categoryIds?.length) {
    aiService.queueClassification(memory.id);
  }

  res.status(201).json({
    success: true,
    data: {
      id: memory.id,
      title: memory.title,
      content: memory.content,
      contentType: memory.contentType,
      categories: memory.categories.map(mc => ({
        id: mc.category.id,
        name: mc.category.name,
        confidenceScore: mc.confidenceScore,
      })),
      tags: memory.tags.map(mt => ({
        id: mt.tag.id,
        name: mt.tag.name,
      })),
      createdAt: memory.createdAt,
    },
  });
};

export const getMemories = async (req: AuthRequest, res: Response) => {
  const query = req.query as Record<string, string>;
  const page = parseInt(query.page || '1');
  const limit = Math.min(parseInt(query.limit || '20'), 100);
  const skip = (page - 1) * limit;

  const where: any = {
    userId: req.userId,
    isDeleted: false,
  };

  if (query.categoryId) {
    where.categories = {
      some: { categoryId: query.categoryId },
    };
  }

  if (query.tagId) {
    where.tags = {
      some: { tagId: query.tagId },
    };
  }

  if (query.startDate || query.endDate) {
    where.createdAt = {};
    if (query.startDate) {
      where.createdAt.gte = new Date(query.startDate);
    }
    if (query.endDate) {
      where.createdAt.lte = new Date(query.endDate);
    }
  }

  const orderBy: any = {};
  const sortField = query.sort || 'createdAt';
  const sortOrder = query.order === 'asc' ? 'asc' : 'desc';
  orderBy[sortField] = sortOrder;

  const [memories, total] = await Promise.all([
    prisma.memory.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
      },
    }),
    prisma.memory.count({ where }),
  ]);

  res.json({
    success: true,
    data: {
      memories: memories.map(m => ({
        id: m.id,
        title: m.title,
        content: m.content.substring(0, 200),
        contentType: m.contentType,
        categories: m.categories.map(mc => ({
          id: mc.category.id,
          name: mc.category.name,
          color: mc.category.color,
        })),
        tags: m.tags.map(mt => ({
          id: mt.tag.id,
          name: mt.tag.name,
          color: mt.tag.color,
        })),
        createdAt: m.createdAt,
        updatedAt: m.updatedAt,
      })),
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalCount: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    },
  });
};

export const getMemory = async (req: AuthRequest, res: Response) => {
  const params = req.params as { id?: string };

  const memory = await prisma.memory.findFirst({
    where: {
      id: params.id,
      userId: req.userId,
      isDeleted: false,
    },
    include: {
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
    },
  });

  if (!memory) {
    throw new AppError('Memory not found', 404);
  }

  res.json({
    success: true,
    data: {
      id: memory.id,
      title: memory.title,
      content: memory.content,
      contentType: memory.contentType,
      categories: memory.categories.map(mc => ({
        id: mc.category.id,
        name: mc.category.name,
        color: mc.category.color,
      })),
      tags: memory.tags.map(mt => ({
        id: mt.tag.id,
        name: mt.tag.name,
        color: mt.tag.color,
      })),
      createdAt: memory.createdAt,
      updatedAt: memory.updatedAt,
    },
  });
};

export const updateMemory = async (req: AuthRequest, res: Response) => {
  const params = req.params as { id?: string };
  const parsed = updateMemorySchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.errors[0].message, 400);
  }

  const { title, content, contentType, categoryIds, tagNames } = parsed.data;

  const existingMemory = await prisma.memory.findFirst({
    where: { id: params.id, userId: req.userId, isDeleted: false },
  });

  if (!existingMemory) {
    throw new AppError('Memory not found', 404);
  }

  const memory = await prisma.memory.update({
    where: { id: params.id },
    data: {
      title,
      content,
      contentType,
      categories: categoryIds ? {
        deleteMany: {},
        create: categoryIds.map(id => ({
          categoryId: id,
          isManual: true,
        })),
      } : undefined,
      tags: tagNames ? {
        deleteMany: {},
        create: await Promise.all(tagNames.map(async (name) => {
          const tag = await prisma.tag.upsert({
            where: { userId_name: { userId: req.userId!, name } },
            update: {},
            create: { userId: req.userId!, name },
          });
          return { tagId: tag.id };
        })),
      } : undefined,
    },
    include: {
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
    },
  });

  res.json({
    success: true,
    data: {
      id: memory.id,
      title: memory.title,
      content: memory.content,
      contentType: memory.contentType,
      categories: memory.categories.map(mc => ({
        id: mc.category.id,
        name: mc.category.name,
      })),
      tags: memory.tags.map(mt => ({
        id: mt.tag.id,
        name: mt.tag.name,
      })),
      createdAt: memory.createdAt,
      updatedAt: memory.updatedAt,
    },
  });
};

export const deleteMemory = async (req: AuthRequest, res: Response) => {
  const params = req.params as { id?: string };

  const existingMemory = await prisma.memory.findFirst({
    where: { id: params.id, userId: req.userId, isDeleted: false },
  });

  if (!existingMemory) {
    throw new AppError('Memory not found', 404);
  }

  await prisma.memory.update({
    where: { id: params.id },
    data: { isDeleted: true, deletedAt: new Date() },
  });

  res.json({
    success: true,
    message: 'Memory deleted successfully',
  });
};

export const getOnThisDay = async (req: AuthRequest, res: Response) => {
  const today = new Date();
  const month = today.getMonth();
  const day = today.getDate();

  const startOfYear = new Date(today.getFullYear(), 0, 0);
  const diff = today.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));

  const yearsAgo = await prisma.memory.findMany({
    where: {
      userId: req.userId,
      isDeleted: false,
      createdAt: {
        not: undefined,
      },
    },
    include: {
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const onThisDay = yearsAgo.filter(memory => {
    const memoryDate = new Date(memory.createdAt);
    return memoryDate.getMonth() === month && memoryDate.getDate() === day;
  });

  const groupedByYear = onThisDay.reduce((acc, memory) => {
    const year = new Date(memory.createdAt).getFullYear();
    if (!acc[year]) {
      acc[year] = [];
    }
    acc[year].push({
      id: memory.id,
      title: memory.title,
      content: memory.content.substring(0, 200),
      contentType: memory.contentType,
      categories: memory.categories.map(mc => ({
        id: mc.category.id,
        name: mc.category.name,
        color: mc.category.color,
      })),
      tags: memory.tags.map(mt => ({
        id: mt.tag.id,
        name: mt.tag.name,
        color: mt.tag.color,
      })),
      createdAt: memory.createdAt,
    });
    return acc;
  }, {} as Record<number, any[]>);

  const years = Object.keys(groupedByYear).map(Number).sort((a, b) => b - a);

  res.json({
    success: true,
    data: {
      years,
      memoriesByYear: groupedByYear,
      dayOfYear,
    },
  });
};
