const admin = require('../firebase');

module.exports = async (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Token manquant' });
    }
    const token = header.split('Bearer ')[1];
    try {
        const decoded = await admin.auth().verifyIdToken(token);
        req.userId = decoded.uid;  // disponible dans toutes les routes
        next();
    } catch (e) {
        return res.status(401).json({ error: 'Token invalide' });
    }
};