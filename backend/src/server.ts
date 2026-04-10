import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { configureSockets } from './socket/index';
import { connectRedis } from './redis/client';

dotenv.config();

const app = express();
const httpServer = createServer(app);

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
    res.send({ status: 'ok' });
});

const PORT = process.env.PORT || 3001;

async function bootstrap() {
    try {
        await connectRedis();
    } catch (err) {
        console.error('Failed to connect to Redis, check if it is running.', err);
    }

    const io = configureSockets(httpServer);

    httpServer.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

bootstrap();
