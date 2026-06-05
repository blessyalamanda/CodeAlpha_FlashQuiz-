const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

module.exports = (db) => {
    const router = express.Router();

    // ================= REGISTER =================
    router.post('/register', async (req, res) => {
        const { name, email, password } = req.body;

        // Validate input
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        try {
            // Check if email already exists
            db.query(
                'SELECT * FROM users WHERE email = ?',
                [email],
                async (err, results) => {
                    if (err) {
                        return res.status(500).json({ message: 'Database error' });
                    }

                    if (results.length > 0) {
                        return res.status(400).json({ message: 'Email already exists' });
                    }

                    // Hash password
                    const hashedPassword = await bcrypt.hash(password, 10);

                    // Insert user
                    db.query(
                        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
                        [name, email, hashedPassword],
                        (err, result) => {
                            if (err) {
                                return res.status(500).json({ message: 'Registration failed' });
                            }

                            const token = jwt.sign(
                                { id: result.insertId, name, email },
                                process.env.JWT_SECRET,
                                { expiresIn: process.env.JWT_EXPIRE }
                            );

                            res.status(201).json({
                                message: 'User registered successfully',
                                token,
                                user: { id: result.insertId, name, email }
                            });
                        }
                    );
                }
            );

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    });

    // ================= LOGIN =================
    router.post('/login', (req, res) => {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password required' });
        }

        db.query(
            'SELECT * FROM users WHERE email = ?',
            [email],
            async (err, results) => {
                if (err) {
                    return res.status(500).json({ message: 'Database error' });
                }

                if (results.length === 0) {
                    return res.status(401).json({ message: 'Invalid credentials' });
                }

                const user = results[0];

                const isMatch = await bcrypt.compare(password, user.password);

                if (!isMatch) {
                    return res.status(401).json({ message: 'Invalid credentials' });
                }

                const token = jwt.sign(
                    { id: user.id, name: user.name, email: user.email },
                    process.env.JWT_SECRET,
                    { expiresIn: process.env.JWT_EXPIRE }
                );

                res.json({
                    message: 'Login successful',
                    token,
                    user: { id: user.id, name: user.name, email: user.email }
                });
            }
        );
    });

    return router;
};