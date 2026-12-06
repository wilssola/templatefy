import { cache } from "@server/services/cache/index.ts";

export class CacheService {
	constructor() {
		if (!cache.isReady) {
			cache
				.connect()
				.then(() => {
					console.log("Cache connected successfully.");
				})
				.catch((error) => {
					console.error("Error connecting to cache:", error);
				});
		}
	}

	async get(key: string): Promise<string | null> {
		try {
			return await cache.get(key);
		} catch (error) {
			console.error(`Error getting key ${key}:`, error);
			return null;
		}
	}

	async set(key: string, value: string, ttl?: number): Promise<boolean> {
		try {
			if (ttl) {
				await cache.setEx(key, ttl, value);
			} else {
				await cache.set(key, value);
			}
			return true;
		} catch (error) {
			console.error(`Error setting key ${key}:`, error);
			return false;
		}
	}

	async getOrSet(
		key: string,
		callback: () => Promise<string> | string,
		ttl?: number,
	): Promise<string | null> {
		try {
			const cachedValue = await this.get(key);

			if (cachedValue !== null) {
				return cachedValue;
			}

			const value = await callback();

			await this.set(key, value, ttl);

			return value;
		} catch (error) {
			console.error(`Error in get or set for key ${key}:`, error);
			return null;
		}
	}

	async delete(key: string): Promise<boolean> {
		try {
			await cache.del(key);
			return true;
		} catch (error) {
			console.error(`Error deleting key ${key}:`, error);
			return false;
		}
	}

	async exists(key: string): Promise<boolean> {
		try {
			const result = await cache.exists(key);
			return result === 1;
		} catch (error) {
			console.error(`Error checking existence of key ${key}:`, error);
			return false;
		}
	}

	async setTtl(key: string, ttl: number): Promise<boolean> {
		try {
			await cache.expire(key, ttl);
			return true;
		} catch (error) {
			console.error(`Error setting TTL for key ${key}:`, error);
			return false;
		}
	}
}
