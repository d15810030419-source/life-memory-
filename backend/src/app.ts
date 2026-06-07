import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './modules/auth/auth.router';
import { memoriesRouter } from './modules/memories/memories.router';
import { categoriesRouter } from './modules/categories/categories.router';
import { tagsRouter } from './modules/tags/tags.router';
import { searchRouter } from './modules/search/search.router';
import { aiRouter } from './modules/ai/ai.router';
import { exportRouter } from './modules/auth/export.router';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/memories', memoriesRouter);
app.use('/api/v1/categories', categoriesRouter);
app.use('/api/v1/tags', tagsRouter);
app.use('/api/v1/search', searchRouter);
app.use('/api/v1/ai', aiRouter);
app.use('/api/v1/user', exportRouter);

app.use(errorHandler);

export { app };
