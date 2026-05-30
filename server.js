const express = require('express');
const cors = require('cors');
const app = express();

// --- IMPORTATION DE VOS ROUTES ---
const notesRouter = require('./routes/notes'); 
const tasksRouter = require('./routes/tasks');

app.use(cors());
app.use(express.json());

// --- LIAISON DES ROUTES ---
// C'est ici que vous définissez que tout ce qui commence par /api/notes
// doit être géré par le fichier routes/notes.js
app.use('/api/notes', notesRouter);
app.use('/api/tasks', tasksRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur prêt sur le port ${PORT}`);
});