import { Response } from 'express';
import { prisma } from '../../db';
import { AuthRequest } from '../../types/express';
import { searchSchema } from './search.dto';
import { AppError } from '../../middleware/errorHandler';

export const search = async (req: AuthRequest, res: Response) => {
  const parsed = searchSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.errors[0].message, 400);
  }

  const { query, filters, highlight, page, limit } = parsed.data;
  const skip = (page - 1) * limit;

  const where: any = {
    userId: req.userId,
    isDeleted: false,
  };

  if (filters?.categoryIds?.length) {
    where.categories = { some: { categoryId: { in: filters.categoryIds } } };
  }

  if (filters?.tagIds?.length) {
    where.tags = { some: { tagId: { in: filters.tagIds } } };
  }

  if (filters?.dateRange) {
    where.createdAt = {};
    if (filters.dateRange.start) {
      where.createdAt.gte = new Date(filters.dateRange.start);
    }
    if (filters.dateRange.end) {
      where.createdAt.lte = new Date(filters.dateRange.end);
    }
  }

  const searchQuery = query.trim();
  const searchConditions = {
    OR: [
      { title: { contains: searchQuery, mode: 'insensitive' as const } },
      { content: { contains: searchQuery, mode: 'insensitive' as const } },
    ],
  };

  const [results, total] = await Promise.all([
    prisma.memory.findMany({
      where: {
        ...where,
        ...searchConditions,
      },
      skip,
      take: limit,
      include: {
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
      },
    }),
    prisma.memory.count({
      where: {
        ...where,
        ...searchConditions,
      },
    }),
  ]);

  const processedResults = results.map(m => {
    let contentHighlight = m.content.substring(0, 200);
    if (highlight) {
      const lowerQuery = query.toLowerCase();
      const lowerContent = contentHighlight.toLowerCase();
      const index = lowerContent.indexOf(lowerQuery);
      if (index !== -1) {
        const start = Math.max(0, index - 50);
        const end = Math.min(contentHighlight.length, index + query.length + 50);
        contentHighlight = (start > 0 ? '...' : '') +
          contentHighlight.substring(start, end) +
          (end < m.content.length ? '...' : '');
      }
    }

    const relevanceScore = (
      (m.title?.toLowerCase().includes(query.toLowerCase()) ? 0.5 : 0) +
      (m.content.toLowerCase().includes(query.toLowerCase()) ? 0.5 : 0)
    );

    return {
      id: m.id,
      title: m.title,
      contentHighlight: contentHighlight.replace(
        new RegExp(`(${query})`, 'gi'),
        '<mark>$1</mark>'
      ),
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
      relevanceScore,
    };
  });

  res.json({
    success: true,
    data: {
      results: processedResults,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalCount: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
      suggestions: [],
    },
  });
};

export const getSearchSuggestions = async (req: AuthRequest, res: Response) => {
  const query = req.query as Record<string, string>;
  const q = (query.q || '').trim();

  if (q.length < 2) {
    return res.json({
      success: true,
      data: { suggestions: [] },
    });
  }

  const [titles, tags] = await Promise.all([
    prisma.memory.findMany({
      where: {
        userId: req.userId,
        isDeleted: false,
        title: { contains: q, mode: 'insensitive' },
      },
      select: { title: true },
      take: 5,
    }),
    prisma.tag.findMany({
      where: {
        userId: req.userId,
        name: { contains: q, mode: 'insensitive' },
      },
      select: { name: true },
      take: 5,
    }),
  ]);

  const suggestions = [
    ...titles.map(t => t.title).filter(Boolean),
    ...tags.map(t => t.name),
  ].slice(0, 10);

  res.json({
    success: true,
    data: { suggestions },
  });
};
