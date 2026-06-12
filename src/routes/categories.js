const router = require('express').Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT * FROM categories ORDER BY name`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

router.get('/:slug/articles', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT a.* FROM articles a
       JOIN categories c ON a.category_id = c.id
       WHERE c.slug = $1
       ORDER BY a.published_at DESC`,
      [req.params.slug]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

module.exports = router;
