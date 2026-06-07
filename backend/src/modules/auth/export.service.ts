import { Response } from 'express';
import { prisma } from '../../db';
import { AuthRequest } from '../../types/express';

export const exportData = async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;

  const [user, memories, categories, tags] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        avatarUrl: true,
        createdAt: true,
        lastLoginAt: true,
      },
    }),
    prisma.memory.findMany({
      where: { userId, isDeleted: false },
      include: {
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.category.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.tag.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  const exportData = {
    exportDate: new Date().toISOString(),
    user,
    memories: memories.map(m => ({
      id: m.id,
      title: m.title,
      content: m.content,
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
    categories: categories.map(c => ({
      id: c.id,
      name: c.name,
      description: c.description,
      color: c.color,
      icon: c.icon,
      createdAt: c.createdAt,
    })),
    tags: tags.map(t => ({
      id: t.id,
      name: t.name,
      color: t.color,
      createdAt: t.createdAt,
    })),
    statistics: {
      totalMemories: memories.length,
      totalCategories: categories.length,
      totalTags: tags.length,
    },
  };

  res.json({
    success: true,
    data: exportData,
  });
};

export const exportDataAsCsv = async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;

  const memories = await prisma.memory.findMany({
    where: { userId, isDeleted: false },
    include: {
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const headers = ['ID', '标题', '内容', '分类', '标签', '创建时间'];
  const rows = memories.map(m => [
    m.id,
    m.title || '',
    m.content.replace(/"/g, '""'),
    m.categories.map(mc => mc.category.name).join('; '),
    m.tags.map(mt => mt.tag.name).join('; '),
    new Date(m.createdAt).toLocaleDateString('zh-CN'),
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="life-memory-export-${new Date().toISOString().split('T')[0]}.csv"`);
  res.send('\ufeff' + csvContent);
};
