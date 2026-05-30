const express = require('express');
const cors = require('cors');
const app = express();

// Middleware pour autoriser les requêtes venant de n'importe où (Android, navigateur, etc.)
app.use(cors());
app.use(express.json()); // Permet à ton serveur de lire des données JSON envoyées par Android

// Route pour les notes
app.get('/notes', (req, res) => {
    res.json([
        { id: "1", title: "Test", content: "Ceci est une note de test" }
    ]);
});

// Route pour les tâches
app.get('/tasks', (req, res) => {
    res.json([
        { id: "1", title: "Tâche 1", description: "Faire les courses" }
    ]);
});

// Configuration du port pour Railway ou local
const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur démarré et en écoute sur le port ${PORT}`);
});