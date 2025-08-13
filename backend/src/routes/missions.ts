import { Router } from 'express';
import { supabase } from '../index.js';

export const router = Router();

router.get('/list', async (_req, res) => {
  const { data, error } = await supabase.from('missions').select('*').order('branch');
  if (error) return res.status(500).json({ error: error.message });
  res.json({ missions: data });
});

router.post('/complete', async (req, res) => {
  const { userId, missionId } = req.body;
  if (!userId || !missionId) return res.status(400).json({ error: 'userId and missionId required' });

  const { error: insErr } = await supabase.from('user_missions')
    .upsert({ user_id: userId, mission_id: missionId, status: 'done', completed_at: new Date().toISOString() });
  if (insErr) return res.status(500).json({ error: insErr.message });

  // reward gems
  await supabase.rpc('noop'); // placeholder for future functions
  res.json({ ok: true });
});
