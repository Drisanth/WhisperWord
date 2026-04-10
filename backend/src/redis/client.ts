import { createClient } from 'redis';
import dotenv from 'dotenv';
dotenv.config();

const memoryStore = new Map<string, string>();
let isConnected = false;

const redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    socket: {
        reconnectStrategy: false
    }
});

redisClient.on('error', (err) => console.log('Redis Client Error:', err.message));

export const connectRedis = async () => {
    try {
        await redisClient.connect();
        isConnected = true;
        console.log('Redis connected successfully');
    } catch (err) {
        console.log('Falling back to in-memory store due to Redis connection failure.');
    }
};

export default {
    get: async (key: string): Promise<string | null> => {
        if (isConnected) return await redisClient.get(key);
        return memoryStore.get(key) || null;
    },
    set: async (key: string, value: string): Promise<any> => {
        if (isConnected) return await redisClient.set(key, value);
        memoryStore.set(key, value);
    },
    expire: async (key: string, seconds: number): Promise<any> => {
        if (isConnected) return await redisClient.expire(key, seconds);
        setTimeout(() => memoryStore.delete(key), seconds * 1000);
    }
};
