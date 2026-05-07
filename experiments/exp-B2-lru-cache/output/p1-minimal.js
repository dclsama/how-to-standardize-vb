/**
 * Minimal LRU Cache with TTL support.
 *
 * Eviction policy: least-recently-used (LRU) — when capacity is reached,
 * the entry with the oldest access time is removed.
 *
 * TTL: each entry lives at most `ttl` milliseconds. Expired entries are
 * lazily evicted on access (get/has) and proactively swept when size is
 * queried (size / entries / keys / values).
 */

class LRUCache {
  /**
   * @param {object} options
   * @param {number} options.max - Maximum number of entries (must be >= 1).
   * @param {number} [options.ttl] - Time-to-live in milliseconds. 0 or
   *   omitted means entries never expire.
   */
  constructor({ max, ttl = 0 }) {
    if (typeof max !== 'number' || max < 1 || !Number.isInteger(max)) {
      throw new TypeError('max must be a positive integer');
    }
    if (typeof ttl !== 'number' || ttl < 0) {
      throw new TypeError('ttl must be a non-negative number');
    }

    this._max = max;
    this._ttl = ttl;
    // Map preserves insertion order — the foundation for LRU behaviour.
    this._map = new Map();
  }

  // ---- helpers -----------------------------------------------------------

  /** Current time in milliseconds (overridable for tests). */
  static now() {
    return Date.now();
  }

  /**
   * Remove stale entries starting from the front of the Map (oldest).
   * Stops at the first non-expired entry since the Map is ordered by
   * insertion/update time which correlates with TTL recency.
   */
  _sweepOne() {
    if (!this._ttl) return;
    const now = LRUCache.now();
    const iter = this._map.entries();
    for (const [key, entry] of iter) {
      if (entry.expiresAt <= now) {
        this._map.delete(key);
      } else {
        // Remaining entries are younger — safe to stop.
        break;
      }
    }
  }

  /** Move a key to the end (MRU position) and return its entry. */
  _touch(key) {
    const entry = this._map.get(key);
    if (!entry) return undefined;

    // Remove & re-insert to bump to the end of the Map.
    this._map.delete(key);
    this._map.set(key, entry);
    return entry;
  }

  // ---- public API --------------------------------------------------------

  /**
   * Get a value by key.
   * @returns {*} The stored value, or `undefined` if missing or expired.
   */
  get(key) {
    const entry = this._map.get(key);
    if (!entry) return undefined;

    if (this._ttl && entry.expiresAt <= LRUCache.now()) {
      this._map.delete(key);
      return undefined;
    }

    return this._touch(key).value;
  }

  /**
   * Store a value.
   * @returns {this}
   */
  set(key, value) {
    // Remove a previous entry for this key (if any) so the size check is
    // accurate before eviction.
    const existed = this._map.delete(key);

    // If we are at capacity and this is a new key, evict the LRU.
    if (!existed && this._map.size >= this._max) {
      // First key in a JS Map is the least-recently-used.
      const lruKey = this._map.keys().next().value;
      this._map.delete(lruKey);
    }

    const entry = { value, expiresAt: Infinity };
    if (this._ttl) {
      entry.expiresAt = LRUCache.now() + this._ttl;
    }

    this._map.set(key, entry);
    return this;
  }

  /** Check if the cache has a key (ignoring expired entries). */
  has(key) {
    const entry = this._map.get(key);
    if (!entry) return false;

    if (this._ttl && entry.expiresAt <= LRUCache.now()) {
      this._map.delete(key);
      return false;
    }

    return true;
  }

  /** Delete a key. Returns `true` if the key existed. */
  delete(key) {
    return this._map.delete(key);
  }

  /** Remove all entries. */
  clear() {
    this._map.clear();
  }

  /** Number of live (non-expired) entries. */
  get size() {
    this._sweepOne();
    return this._map.size;
  }

  /** Iterator over live [key, value] pairs. Implements the iterable protocol. */
  *[Symbol.iterator]() {
    this._sweepOne();
    const now = LRUCache.now();
    for (const [key, entry] of this._map) {
      if (!this._ttl || entry.expiresAt > now) {
        yield [key, entry.value];
      }
    }
  }

  /** Array of live keys (oldest first). */
  keys() {
    this._sweepOne();
    const now = LRUCache.now();
    const result = [];
    for (const [key, entry] of this._map) {
      if (!this._ttl || entry.expiresAt > now) {
        result.push(key);
      }
    }
    return result;
  }

  /** Array of live values (oldest first). */
  values() {
    this._sweepOne();
    const now = LRUCache.now();
    const result = [];
    for (const [key, entry] of this._map) {
      if (!this._ttl || entry.expiresAt > now) {
        result.push(entry.value);
      }
    }
    return result;
  }

  /** Array of live [key, value] pairs (oldest first). */
  entries() {
    this._sweepOne();
    const now = LRUCache.now();
    const result = [];
    for (const [key, entry] of this._map) {
      if (!this._ttl || entry.expiresAt > now) {
        result.push([key, entry.value]);
      }
    }
    return result;
  }

  /** Execute a callback for each live entry (oldest first). */
  forEach(callback, thisArg) {
    this._sweepOne();
    const now = LRUCache.now();
    for (const [key, entry] of this._map) {
      if (!this._ttl || entry.expiresAt > now) {
        callback.call(thisArg, entry.value, key, this);
      }
    }
  }
}

module.exports = { LRUCache };
