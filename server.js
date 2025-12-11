const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize database connection and update schema
const db = new sqlite3.Database('scoutlink.db', (err) => {
    if (err) {
        console.error('DB connection error', err);
    } else {
        console.log('Connected to SQLite database');
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT UNIQUE,
            passwordhash TEXT,
            usertype TEXT,
            city TEXT,
            province TEXT,
            profileimg TEXT
        )`);
    }
});

// Register endpoint
app.post('/api/register', async (req, res) => {
    const { name, email, password, usertype, city, province } = req.body;
    if (!name || !email || !password || !usertype) {
        return res.status(400).json({ error: 'Please provide all required fields.' });
    }
    const passwordhash = await bcrypt.hash(password, 10);
    db.run('INSERT INTO users (name, email, passwordhash, usertype, city, province) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, passwordhash, usertype, city || null, province || null],
        function (err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint')) {
                    return res.status(409).json({ error: 'Email already registered.' });
                }
                return res.status(500).json({ error: 'Database error.' });
            }
            res.status(201).json({ message: 'User registered.', userId: this.lastID });
        }
    );
});

// Login endpoint
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required.' });
    }
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err || !user) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }
        const validPassword = await bcrypt.compare(password, user.passwordhash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }
        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                usertype: user.usertype,
                city: user.city,
                province: user.province,
                profileimg: user.profileimg
            }
        });
    });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Backend server running at http://localhost:${PORT}`);
});
