const express = require('express');
const router = express.Router();

module.exports = (db, authenticateToken) => {
    // Get all flashcards
    router.get('/', authenticateToken, (req, res) => {
        db.query(
            'SELECT * FROM flashcards WHERE user_id = ? ORDER BY created_at DESC',
            [req.user.id],
            (err, results) => {
                if (err) return res.status(500).json({ error: 'Database error' });
                res.json(results);
            }
        );
    });

    // Create flashcard
    router.post('/', authenticateToken, (req, res) => {
        const { question, answer, category, difficulty } = req.body;
        
        if (!question || !answer) {
            return res.status(400).json({ error: 'Question and answer required' });
        }
        
        db.query(
            'INSERT INTO flashcards (user_id, question, answer, category, difficulty) VALUES (?, ?, ?, ?, ?)',
            [req.user.id, question, answer, category || 'General', difficulty || 'Medium'],
            (err, result) => {
                if (err) return res.status(500).json({ error: 'Database error' });
                res.json({ id: result.insertId, message: 'Flashcard created' });
            }
        );
    });

    // Update flashcard
    router.put('/:id', authenticateToken, (req, res) => {
        const { question, answer, category, difficulty } = req.body;
        
        db.query(
            'UPDATE flashcards SET question = ?, answer = ?, category = ?, difficulty = ? WHERE id = ? AND user_id = ?',
            [question, answer, category, difficulty, req.params.id, req.user.id],
            (err, result) => {
                if (err) return res.status(500).json({ error: 'Database error' });
                if (result.affectedRows === 0) {
                    return res.status(404).json({ error: 'Flashcard not found' });
                }
                res.json({ message: 'Flashcard updated' });
            }
        );
    });

    // Delete flashcard
    router.delete('/:id', authenticateToken, (req, res) => {
        db.query(
            'DELETE FROM flashcards WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id],
            (err, result) => {
                if (err) return res.status(500).json({ error: 'Database error' });
                if (result.affectedRows === 0) {
                    return res.status(404).json({ error: 'Flashcard not found' });
                }
                res.json({ message: 'Flashcard deleted' });
            }
        );
    });

    return router;
};