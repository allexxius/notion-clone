
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db from './db.js';
import authRoutes from './routes/auth.js';
import pagesRoutes from './routes/pages.js';

dotenv.config();

const app = express();

app.use(cors({
    origin: 'http://localhost:5173'
}));

app.use(express.json());

app.use('/api/auth', authRoutes);

app.use('/api/pages', pagesRoutes);

// Test endpoint
app.get('/', (req, res) => {
    res.send('Notion Clone API is running!');
});

// Test MySQL connection
app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT 1');

        res.json({
            message: 'Server and MySQL are working!',
            database: 'Connected'
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Database connection failed'
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});