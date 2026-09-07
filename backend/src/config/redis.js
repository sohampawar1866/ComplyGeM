import Redis from "ioredis"

const redisOptions = {
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: Number(process.env.REDIS_PORT) || 6379,
    maxRetriesPerRequest: null,
    lazyConnect: true
}

const redisConnection = new Redis(redisOptions)

export { redisConnection, redisOptions }
