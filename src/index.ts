import express from 'express';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createClient } from 'redis';
import { authRouter } from './auth';
import { profileRouter } from './profile';
import { snapRouter } from './routes/snaps';
import { pool } from './db';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: { origin: '*' }
});

app.use(express.json());

// --- Routes ---
app.use('/auth', authRouter);
app.use('/profile', profileRouter);
app.use('/api/snaps', snapRouter);

// Redis Client (for leaderboards + cache)
const redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379'
});
redisClient.on('error', (err) => console.log('Redis Client Error', err));

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', game: 'WildSnap', activeUsers: io.engine.clientsCount });
});

// Species search endpoint
app.get('/api/species/search', async (req, res) => {
    const q = req.query.q as string;
    if (!q) return res.status(400).json({ error: 'Query parameter q required' });
    const { searchSpecies } = await import('./services/speciesId');
    const results = await searchSpecies(q);
    res.json(results);
});

// --- WebSocket for real-time score push ---
const connectedUsers = new Map<string, string>();

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);
    
    socket.on('authenticate', (userId: string) => {
        connectedUsers.set(userId, socket.id);
    });
    
    socket.on('disconnect', () => {
        for (const [userId, sid] of connectedUsers.entries()) {
            if (sid === socket.id) { connectedUsers.delete(userId); break; }
        }
    });
});

// --- Server Startup ---
async function startServer() {
    try {
        await redisClient.connect();
        console.log('✅ Connected to Redis');
    } catch (err) {
        console.warn('⚠️  Redis not available — running without cache');
    }

    try {
        await pool.query('SELECT NOW()');
        console.log('✅ Connected to PostgreSQL');
    } catch (err) {
        console.error('❌ Failed to connect to PostgreSQL', err);
        process.exit(1);
    }

    httpServer.listen(port, () => {
        console.log(`🌿 WildSnap server running on port ${port}`);
    });
}

startServer().catch(console.error);
