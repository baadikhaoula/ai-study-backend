const express = require('express');
const admin   = require('../firebase');
const auth    = require('../middleware/auth');
const router  = express.Router();
const db      = admin.firestore();

// GET /api/notes — toutes les notes de l'utilisateur
router.get('/', auth, async (req, res) => {
    const snap = await db.collection('notes')
        .where('userId', '==', req.userId)
        .orderBy('updatedAt', 'desc')
        .get();
    const notes = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json(notes);
});

// POST /api/notes — créer une note
router.post('/', auth, async (req, res) => {
    const { title, content } = req.body;
    const note = {
        userId: req.userId, title, content, summary: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    const ref = await db.collection('notes').add(note);
    res.json({ id: ref.id, ...note });
});

// PUT /api/notes/:id — modifier
router.put('/:id', auth, async (req, res) => {
    const { title, content, summary } = req.body;
    await db.collection('notes').doc(req.params.id).update({
        title, content, summary, updatedAt: new Date().toISOString()
    });
    res.json({ success: true });
});

// DELETE /api/notes/:id — supprimer
router.delete('/:id', auth, async (req, res) => {
    await db.collection('notes').doc(req.params.id).delete();
    res.json({ success: true });
});

module.exports = router;