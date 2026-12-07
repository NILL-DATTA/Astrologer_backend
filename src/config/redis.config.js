const Redis = require("ioredis");

let redisClient = null;
let isRedisAvailable = false;

const isTest = process.env.NODE_ENV === "test";

if (!isTest) {
    const redisUrl =
        process.env.REDIS_URL || "redis://127.0.0.1:6379";

    redisClient = new Redis(redisUrl, {
        maxRetriesPerRequest: 1,
        connectTimeout: 5000,
        retryStrategy(times) {
            if (times > 3) {
                isRedisAvailable = false;
                return 5000;
            }

            return Math.min(times * 500, 2000);
        },
    });

    redisClient.on("ready", () => {
        console.log("Redis connected");
        isRedisAvailable = true;
    });

    redisClient.on("error", (err) => {
        console.log("Redis error:", err.message);
        isRedisAvailable = false;
    });

    redisClient.on("end", () => {
        isRedisAvailable = false;
    });
}

module.exports = {
    redisClient,
    isRedisAvailable: () => isRedisAvailable,
};