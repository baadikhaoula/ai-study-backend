const express = require('express');
const app = express();

// Exemple de route pour les notes
app.get('/notes', (req, res) => {
    // Pour tester, envoie un JSON simple
    res.json([
        { id: "1", title: "Test", content: "Ceci est une note de test" }
    ]);
});

// Exemple pour les tâches
app.get('/tasks', (req, res) => {
    res.json([
        { id: "1", title: "Tâche 1", description: "Faire les courses" }
    ]);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});