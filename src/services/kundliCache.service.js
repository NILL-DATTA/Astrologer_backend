
const AstrologyProfile = require("../models/astrologyProfile.model");
const { calculateKundli } = require("./kundli.service");
const { redisClient, isRedisAvailable } = require("../config/redis.config");

const CACHE_TTL_SECONDS = 60 * 60;
const cacheKeyFor = (userId) => `kundli:${userId}`;

const memoryCache = new Map();

const getFromMemory = (userId) => {
    const entry = memoryCache.get(userId);
    if (!entry) return null;
    if (Date.now() - entry.cachedAt > CACHE_TTL_SECONDS * 1000) {
        memoryCache.delete(userId);
        return null;
    }
    return entry.data;
};

const setInMemory = (userId, data) => {
    memoryCache.set(userId, { data, cachedAt: Date.now() });
};


const getUserKundli = async (userId) => {
    const key = cacheKeyFor(userId);

    // 1) Redis cache
    if (isRedisAvailable()) {
        try {
            const cached = await redisClient.get(key);
            if (cached) return JSON.parse(cached);
        } catch (err) {
            console.warn("[kundliCache] Redis read failed, falling back:", err.message);
        }
    }

    const fromMemory = getFromMemory(userId);
    if (fromMemory) return fromMemory;

    const profile = await AstrologyProfile.findOne({ user: userId }).lean();

    if (!profile) {
        throw new Error("PROFILE_NOT_FOUND");
    }

    if (profile.timezone === undefined || profile.timezone === null) {
        throw new Error("MISSING_TIMEZONE");
    }

    const kundli = await calculateKundli({
        dateOfBirth: profile.dateOfBirth,
        timeOfBirth: profile.timeOfBirth,
        timezone: profile.timezone,
        latitude: profile.birthPlace.latitude,
        longitude: profile.birthPlace.longitude,
    });

    const result = { profile, kundli };

    setInMemory(userId, result);

    if (isRedisAvailable()) {
        redisClient
            .set(key, JSON.stringify(result), "EX", CACHE_TTL_SECONDS)
            .catch((err) => console.warn("[kundliCache] Redis write failed:", err.message));
    }

    return result;
};


const invalidateUserKundli = async (userId) => {
    memoryCache.delete(userId);

    if (isRedisAvailable()) {
        try {
            await redisClient.del(cacheKeyFor(userId));
        } catch (err) {
            console.warn("[kundliCache] Redis invalidate failed:", err.message);
        }
    }
};

module.exports = { getUserKundli, invalidateUserKundli };
