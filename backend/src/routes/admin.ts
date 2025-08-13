import { Router } from 'express';
import { supabase } from '../index.js';
import fs from 'fs';
import path from 'path';
import url from 'url';

export const router = Router();

router.post('/seed', async (_req, res) => {
  try {
    const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
    const file = path.resolve(__dirname, '../../../supabase/seed_missions.json');
    const raw = fs.readFileSync(file, 'utf-8');
    const missions = JSON.parse(raw);
    for (const m of missions) {
      const { error } = await supabase.from('missions').upsert({
        branch: m.branch,
        title: m.title,
        description: m.description,
        rarity: m.rarity,
        premium: m.premium,
        unlock_predicate: m.unlock_predicate
      }, { onConflict: 'title' });
      if (error) throw error;
    }
    res.json({ ok: true, count: missions.length });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});
