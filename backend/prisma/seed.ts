import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  const passwordHash = await bcrypt.hash('password123', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      passwordHash,
      username: 'Demo User',
    },
  });

  console.log('Created demo user:', user.email);

  const categories = [
    { name: '工作', description: '工作相关记录', color: '#3B82F6' },
    { name: '生活', description: '日常生活记录', color: '#10B981' },
    { name: '学习', description: '学习和成长', color: '#8B5CF6' },
    { name: '旅行', description: '旅行见闻', color: '#F59E0B' },
    { name: '健康', description: '健康和运动', color: '#EF4444' },
    { name: '财务', description: '财务相关', color: '#6366F1' },
    { name: '人际关系', description: '人际交往', color: '#EC4899' },
    { name: '兴趣爱好', description: '爱好和兴趣', color: '#14B8A6' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { userId_name: { userId: user.id, name: cat.name } },
      update: {},
      create: { ...cat, userId: user.id },
    });
  }

  console.log('Created categories');

  const memories = [
    {
      title: '第一次使用Life Memory',
      content: '今天开始使用Life Memory来记录生活中的点滴。这是一个AI驱动的个人记忆管理系统，可以帮助我更好地整理和回顾日常生活中的重要时刻。',
      contentType: 'text',
    },
    {
      title: '项目启动会议',
      content: '今天参加了新项目的启动会议，项目代号"Life Memory"。团队讨论了产品设计和开发计划，预计需要3个月完成第一版开发。',
      contentType: 'text',
    },
    {
      title: '学习React Hooks',
      content: '今天学习了React Hooks的使用，包括useState、useEffect、useContext等。掌握了自定义Hooks的编写方法，为后续开发打下基础。',
      contentType: 'text',
    },
  ];

  for (const memory of memories) {
    await prisma.memory.create({
      data: { ...memory, userId: user.id },
    });
  }

  console.log('Created sample memories');
  console.log('Seed completed!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
