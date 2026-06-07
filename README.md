# Life Memory - AI驱动的个人记忆管理系统

## 技术栈

### 后端
- Node.js + Express
- TypeScript
- PostgreSQL + Prisma ORM
- JWT认证
- OpenAI API (AI分类)

### 前端
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Redux Toolkit
- React Router v6

## 快速开始

### 前置要求
- Node.js 18+
- PostgreSQL 14+
- npm 或 yarn

### 后端设置
```bash
cd backend
npm install
cp .env.example .env
# 编辑 .env 配置数据库连接
npm run dev
```

### 前端设置
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### 数据库迁移
```bash
cd backend
npx prisma migrate dev
npx prisma db seed
```

## 功能

- [x] 用户认证（注册、登录、JWT）
- [x] 记忆管理（创建、读取、更新、删除）
- [x] AI自动分类
- [x] 全文搜索
- [ ] 标签管理
- [ ] 分类管理
- [ ] 数据导出
- [ ] 移动端适配
