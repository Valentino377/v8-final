import { Router } from 'express';
import { supabase } from '../index.js';

export const router = Router();

router.post('/ensure-profile', async (req, res) => {
  const { userId, email } = req.body;
  if (!userId || !email) return res.status(400).json({ error: 'userId and email required' });

  const { data, error } = await supabase
    .from('profiles')
    .upsert({ id: userId, email }, { onConflict: 'id' })
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ profile: data });
});

router.post('/set-premium', async (req, res) => {
  const { userId, isPremium } = req.body;
  if (!userId) return res.status(400).json({ error: 'userId required' });
  const { data, error } = await supabase
    .from('profiles')
    .update({ is_premium: !!isPremium })
    .eq('id', userId)
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ profile: data });
});

router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
  if (error) return res.status(500).json({ error: error.message });
  res.json({ profile: data });
});
