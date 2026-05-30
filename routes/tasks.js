// ============================================================
//  routes/tasks.js  —  AI Study Assistant Backend
//  CRUD complet des tâches + organisation IA
// ============================================================

const express = require('express');
const admin   = require('../firebase');
const auth    = require('../middleware/auth');
const router  = express.Router();
const db      = admin.firestore();

// ─────────────────────────────────────────────────────────────
//  GET /api/tasks
//  Récupérer toutes les tâches de l'utilisateur connecté
// ─────────────────────────────────────────────────────────────
router.get('/', auth, async (req, res) => {
    try {
        const snapshot = await db
            .collection('tasks')
            .where('userId', '==', req.userId)
            .orderBy('createdAt', 'desc')
            .get();

        const tasks = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        res.status(200).json(tasks);

    } catch (error) {
        console.error('GET /tasks error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// ─────────────────────────────────────────────────────────────
//  GET /api/tasks/:id
//  Récupérer une tâche précise par son ID
// ─────────────────────────────────────────────────────────────
router.get('/:id', auth, async (req, res) => {
    try {
        const doc = await db.collection('tasks').doc(req.params.id).get();

        if (!doc.exists) {
            return res.status(404).json({ error: 'Tâche introuvable' });
        }

        // Vérifier que la tâche appartient bien à l'utilisateur connecté
        if (doc.data().userId !== req.userId) {
            return res.status(403).json({ error: 'Accès refusé' });
        }

        res.status(200).json({ id: doc.id, ...doc.data() });

    } catch (error) {
        console.error('GET /tasks/:id error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// ─────────────────────────────────────────────────────────────
//  POST /api/tasks
//  Créer une nouvelle tâche
//  Body attendu : { title, description, priority, deadline }
// ─────────────────────────────────────────────────────────────
router.post('/', auth, async (req, res) => {
    try {
        const { title, description, priority, deadline } = req.body;

        // Validation des champs obligatoires
        if (!title || title.trim() === '') {
            return res.status(400).json({ error: 'Le titre est obligatoire' });
        }

        // Validation de la priorité
        const validPriorities = ['high', 'medium', 'low'];
        const taskPriority = priority && validPriorities.includes(priority)
            ? priority
            : 'medium';  // valeur par défaut

        const now = new Date().toISOString();

        const newTask = {
            userId:      req.userId,
            title:       title.trim(),
            description: description ? description.trim() : '',
            priority:    taskPriority,
            deadline:    deadline || '',         // format : "2025-06-30"
            isDone:      false,
            createdAt:   now,
            updatedAt:   now
        };

        const docRef = await db.collection('tasks').add(newTask);

        res.status(201).json({ id: docRef.id, ...newTask });

    } catch (error) {
        console.error('POST /tasks error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// ─────────────────────────────────────────────────────────────
//  PUT /api/tasks/:id
//  Modifier une tâche existante (titre, description, priorité, deadline)
//  Body attendu : { title?, description?, priority?, deadline?, isDone? }
// ─────────────────────────────────────────────────────────────
router.put('/:id', auth, async (req, res) => {
    try {
        const docRef = db.collection('tasks').doc(req.params.id);
        const doc    = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: 'Tâche introuvable' });
        }

        if (doc.data().userId !== req.userId) {
            return res.status(403).json({ error: 'Accès refusé' });
        }

        // Construire l'objet de mise à jour (seulement les champs envoyés)
        const updates = { updatedAt: new Date().toISOString() };

        if (req.body.title       !== undefined) updates.title       = req.body.title.trim();
        if (req.body.description !== undefined) updates.description = req.body.description.trim();
        if (req.body.deadline    !== undefined) updates.deadline    = req.body.deadline;
        if (req.body.isDone      !== undefined) updates.isDone      = Boolean(req.body.isDone);

        if (req.body.priority !== undefined) {
            const validPriorities = ['high', 'medium', 'low'];
            updates.priority = validPriorities.includes(req.body.priority)
                ? req.body.priority
                : 'medium';
        }

        await docRef.update(updates);

        res.status(200).json({ success: true, updated: updates });

    } catch (error) {
        console.error('PUT /tasks/:id error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// ─────────────────────────────────────────────────────────────
//  PATCH /api/tasks/:id/toggle
//  Basculer l'état isDone d'une tâche (fait / pas fait)
//  Raccourci pratique pour la checkbox dans l'app
// ─────────────────────────────────────────────────────────────
router.patch('/:id/toggle', auth, async (req, res) => {
    try {
        const docRef = db.collection('tasks').doc(req.params.id);
        const doc    = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: 'Tâche introuvable' });
        }

        if (doc.data().userId !== req.userId) {
            return res.status(403).json({ error: 'Accès refusé' });
        }

        const currentState = doc.data().isDone;
        const newState     = !currentState;

        await docRef.update({
            isDone:    newState,
            updatedAt: new Date().toISOString()
        });

        res.status(200).json({
            success: true,
            isDone:  newState,
            message: newState ? 'Tâche marquée comme terminée' : 'Tâche remise en cours'
        });

    } catch (error) {
        console.error('PATCH /tasks/:id/toggle error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// ─────────────────────────────────────────────────────────────
//  DELETE /api/tasks/:id
//  Supprimer une tâche
// ─────────────────────────────────────────────────────────────
router.delete('/:id', auth, async (req, res) => {
    try {
        const docRef = db.collection('tasks').doc(req.params.id);
        const doc    = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: 'Tâche introuvable' });
        }

        if (doc.data().userId !== req.userId) {
            return res.status(403).json({ error: 'Accès refusé' });
        }

        await docRef.delete();

        res.status(200).json({ success: true, message: 'Tâche supprimée' });

    } catch (error) {
        console.error('DELETE /tasks/:id error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// ─────────────────────────────────────────────────────────────
//  DELETE /api/tasks/done/all
//  Supprimer toutes les tâches terminées (nettoyage en masse)
// ─────────────────────────────────────────────────────────────
router.delete('/done/all', auth, async (req, res) => {
    try {
        const snapshot = await db
            .collection('tasks')
            .where('userId', '==', req.userId)
            .where('isDone', '==', true)
            .get();

        if (snapshot.empty) {
            return res.status(200).json({
                success: true,
                deleted: 0,
                message: 'Aucune tâche terminée à supprimer'
            });
        }

        // Suppression en batch (plus efficace que boucle)
        const batch = db.batch();
        snapshot.docs.forEach(doc => batch.delete(doc.ref));
        await batch.commit();

        res.status(200).json({
            success: true,
            deleted: snapshot.size,
            message: `${snapshot.size} tâche(s) terminée(s) supprimée(s)`
        });

    } catch (error) {
        console.error('DELETE /tasks/done/all error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// ─────────────────────────────────────────────────────────────
//  GET /api/tasks/stats/summary
//  Statistiques des tâches de l'utilisateur
//  Retourne : total, done, pending, par priorité
// ─────────────────────────────────────────────────────────────
router.get('/stats/summary', auth, async (req, res) => {
    try {
        const snapshot = await db
            .collection('tasks')
            .where('userId', '==', req.userId)
            .get();

        const tasks = snapshot.docs.map(d => d.data());

        const stats = {
            total:   tasks.length,
            done:    tasks.filter(t => t.isDone).length,
            pending: tasks.filter(t => !t.isDone).length,
            byPriority: {
                high:   tasks.filter(t => t.priority === 'high'   && !t.isDone).length,
                medium: tasks.filter(t => t.priority === 'medium' && !t.isDone).length,
                low:    tasks.filter(t => t.priority === 'low'    && !t.isDone).length,
            },
            overdue: tasks.filter(t => {
                if (!t.deadline || t.isDone) return false;
                return new Date(t.deadline) < new Date();
            }).length
        };

        res.status(200).json(stats);

    } catch (error) {
        console.error('GET /tasks/stats error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;