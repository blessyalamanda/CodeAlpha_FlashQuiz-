const express = require('express');
const router = express.Router();

module.exports = (db, authenticateToken) => {
    // Get quiz questions
    router.get('/questions', authenticateToken, (req, res) => {
        db.query(
            'SELECT id, question, answer FROM flashcards WHERE user_id = ?',
            [req.user.id],
            (err, results) => {
                if (err) return res.status(500).json({ error: 'Database error' });
                
                const shuffled = [...results];
                for (let i = shuffled.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
                }
                
                const quizQuestions = shuffled.slice(0, 20).map(q => ({
                    id: q.id,
                    question: q.question,
                    answer: q.answer
                }));
                
                res.json(quizQuestions);
            }
        );
    });

    // Submit quiz
    router.post('/submit', authenticateToken, (req, res) => {
        const { answers } = req.body;
        
        db.query(
            'SELECT id, question, answer FROM flashcards WHERE user_id = ?',
            [req.user.id],
            (err, flashcards) => {
                if (err) return res.status(500).json({ error: 'Database error' });
                
                let score = 0;
                const results = [];
                
                flashcards.forEach(flashcard => {
                    const userAnswer = answers[flashcard.id];
                    const isCorrect = userAnswer && userAnswer.toLowerCase().trim() === flashcard.answer.toLowerCase().trim();
                    if (isCorrect) score++;
                    results.push({
                        id: flashcard.id,
                        question: flashcard.question,
                        correctAnswer: flashcard.answer,
                        userAnswer: userAnswer || '',
                        isCorrect
                    });
                });
                
                const percentage = flashcards.length > 0 ? (score / flashcards.length) * 100 : 0;
                
                db.query(
                    'INSERT INTO quiz_history (user_id, score, total_questions, percentage) VALUES (?, ?, ?, ?)',
                    [req.user.id, score, flashcards.length, percentage],
                    (err) => {
                        if (err) console.error('Failed to save quiz history:', err);
                    }
                );
                
                res.json({
                    score,
                    total: flashcards.length,
                    percentage,
                    results
                });
            }
        );
    });

    // Get quiz history
    router.get('/history', authenticateToken, (req, res) => {
        db.query(
            'SELECT * FROM quiz_history WHERE user_id = ? ORDER BY taken_at DESC LIMIT 10',
            [req.user.id],
            (err, results) => {
                if (err) return res.status(500).json({ error: 'Database error' });
                res.json(results);
            }
        );
    });

    return router;
};