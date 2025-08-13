import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { createClient } from '@supabase/supabase-js';
import { router as usersRouter } from './routes/users.js';
import { router as missionsRouter } from './routes/missions.js';
import { router as adminRouter } from './routes/admin.js';

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

export const supabase = createClient(
  process.env.SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/users', usersRouter);
app.use('/missions', missionsRouter);
app.use('/admin', adminRouter);

app.listen(PORT, () => {
  console.log(`[backend] listening on http://localhost:${PORT}`);
});
