const express   = require('express');
const Anthropic  = require('@anthropic-ai/sdk');
const authMiddleware = require('../middleware/auth');
const router    = express.Router();
const client    = new Anthropic();

// POST /api/ai/summarize
router.post('/summarize', authMiddleware, async (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Texte requis' });

    try {
        const response = await client.messages.create({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 500,
            messages: [{
                role: 'user',
                content: `Tu es un assistant étudiant. Résume ce texte en 3 à 5 points clés, en français, de façon concise et claire :\n\n${text}`
            }]
        });
        res.json({ summary: response.content[0].text });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// POST /api/ai/chat
router.post('/chat', authMiddleware, async (req, res) => {
    const { messages } = req.body; // [{role, content}, ...]
    if (!messages) return res.status(400).json({ error: 'Messages requis' });

    try {
        const response = await client.messages.create({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 1024,
            system: `Tu es un assistant étudiant intelligent, bienveillant et pédagogique. 
Tu aides les étudiants à comprendre leurs cours, à réviser, et à organiser leur travail.
Réponds toujours en français de façon claire et structurée.`,
            messages: messages
        });
        res.json({ reply: response.content[0].text });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// POST /api/ai/organize-tasks
router.post('/organize-tasks', authMiddleware, async (req, res) => {
    const { tasks } = req.body;
    const taskList = tasks.map((t, i) => `${i+1}. ${t.title} (priorité: ${t.priority}, deadline: ${t.deadline})`).join('\n');

    try {
        const response = await client.messages.create({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 400,
            messages: [{
                role: 'user',
                content: `En tant qu'assistant étudiant, organise ces tâches par ordre de priorité et donne un conseil pour chacune:\n${taskList}`
            }]
        });
        res.json({ suggestion: response.content[0].text });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

module.exports = router;