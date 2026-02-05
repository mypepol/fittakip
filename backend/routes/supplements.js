const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// GET /api/supplements
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    // Supplementleri getir
    const { data: supplements, error } = await supabase
      .from('supplements')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    // Bugunun loglarini getir
    const { data: todayLogs } = await supabase
      .from('supplement_logs')
      .select('supplement_id, taken')
      .eq('user_id', userId)
      .eq('date', today)
      .eq('taken', true);

    const takenIds = new Set((todayLogs || []).map((l) => l.supplement_id));

    // Status bilgisi ekle
    const supplementsWithStatus = supplements.map((s) => ({
      ...s,
      taken_today: takenIds.has(s.id),
      today_dose_count: takenIds.has(s.id) ? 1 : 0,
    }));

    res.json({ supplements: supplementsWithStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/supplements/status - Bugunun durumu
router.get('/status', async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    const { data: supplements } = await supabase
      .from('supplements')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true);

    const { data: todayLogs } = await supabase
      .from('supplement_logs')
      .select('supplement_id, taken')
      .eq('user_id', userId)
      .eq('date', today)
      .eq('taken', true);

    const takenIds = new Set((todayLogs || []).map((l) => l.supplement_id));

    const supplementsWithStatus = (supplements || []).map((s) => ({
      ...s,
      taken_today: takenIds.has(s.id),
      today_dose_count: takenIds.has(s.id) ? 1 : 0,
    }));

    res.json({ supplements: supplementsWithStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/supplements
router.post('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, stock, daily_amount, reminder_time, stock_warning_days } = req.body;

    const { data, error } = await supabase
      .from('supplements')
      .insert({
        user_id: userId,
        name,
        stock: stock || 0,
        daily_amount: daily_amount || 1,
        reminder_time,
        stock_warning_days: stock_warning_days || 7,
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ supplement: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/supplements/:id
router.put('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const updates = req.body;

    const { data, error } = await supabase
      .from('supplements')
      .update(updates)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    res.json({ supplement: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/supplements/:id
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const { error } = await supabase
      .from('supplements')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/supplements/:id/take - Supplement aldim isaretle
router.post('/:id/take', async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const today = new Date().toISOString().split('T')[0];

    // Log olustur veya guncelle (upsert)
    const { data: log, error: logError } = await supabase
      .from('supplement_logs')
      .upsert(
        {
          user_id: userId,
          supplement_id: id,
          date: today,
          taken: true,
          taken_at: new Date().toISOString(),
        },
        { onConflict: 'supplement_id,date' }
      )
      .select()
      .single();

    if (logError) throw logError;

    // Stogu 1 azalt
    const { data: supplement } = await supabase
      .from('supplements')
      .select('stock')
      .eq('id', id)
      .single();

    if (supplement && supplement.stock > 0) {
      await supabase
        .from('supplements')
        .update({ stock: supplement.stock - 1 })
        .eq('id', id);
    }

    res.json({ success: true, log });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
