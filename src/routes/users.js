const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

router.get('/me', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, nickname, email, house, avatar_url, created_at FROM users WHERE id = $1`,
      [req.userId]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

router.put('/me', auth, async (req, res) => {
  const { nickname, house, avatar_url } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE users SET nickname = COALESCE($1, nickname), house = COALESCE($2, house), avatar_url = COALESCE($3, avatar_url)
       WHERE id = $4 RETURNING id, name, nickname, email, house, avatar_url`,
      [nickname, house, avatar_url, req.userId]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

router.get('/me/saved', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT a.*, c.name AS category_name
       FROM saved_articles sa
       JOIN articles a ON sa.article_id = a.id
       LEFT JOIN categories c ON a.category_id = c.id
       WHERE sa.user_id = $1
       ORDER BY sa.saved_at DESC`,
      [req.userId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

router.post('/me/saved/:articleId', auth, async (req, res) => {
  try {
    await pool.query(
      `INSERT INTO saved_articles (user_id, article_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [req.userId, req.params.articleId]
    );
    res.status(201).json({ saved: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

router.delete('/me/saved/:articleId', auth, async (req, res) => {
  try {
    await pool.query(
      `DELETE FROM saved_articles WHERE user_id = $1 AND article_id = $2`,
      [req.userId, req.params.articleId]
    );
    res.json({ saved: false });
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

router.get('/me/notifications', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.userId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

router.put('/me/notifications/preferences', auth, async (req, res) => {
  const { notif_noticias, notif_atualizacoes, notif_conteudo, notif_comentarios } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE notification_preferences
       SET notif_noticias = COALESCE($1, notif_noticias),
           notif_atualizacoes = COALESCE($2, notif_atualizacoes),
           notif_conteudo = COALESCE($3, notif_conteudo),
           notif_comentarios = COALESCE($4, notif_comentarios)
       WHERE user_id = $5 RETURNING *`,
      [notif_noticias, notif_atualizacoes, notif_conteudo, notif_comentarios, req.userId]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

module.exports = router;
