/**
 * LRUCache — Least Recently Used cache with optional TTL support.
 *
 * Design decisions:
 *   - Doubly-linked list (sentinel head/tail) + Map for O(1) get/put/evict.
 *   - Lazy expiration: expired entries are removed on access (get / put-update),
 *     not via a background timer. This keeps all operations O(1) without
 *     additional overhead.
 *   - TTL <= 0 is treated as "no expiration".  A zero or negative TTL would
 *     cause every entry to be instantly stale, which has no practical use.
 *     If you need entries to expire immediately, do not put them in the cache.
 */
class LRUCache {
  /**
   * @param {number} capacity  Maximum number of entries. 0 means "store nothing".
   * @param {number} [ttlMs]   Optional TTL in milliseconds. Values <= 0 mean no expiry.
   */
  constructor(capacity, ttlMs) {
    this.capacity = capacity;
    this.ttlMs = ttlMs;
    this._map = new Map();

    // Sentinel nodes for the doubly-linked list.
    // head <-> ... <-> tail  where head side = MRU, tail side = LRU.
    this._head = { prev: null, next: null };
    this._tail = { prev: null, next: null };
    this._head.next = this._tail;
    this._tail.prev = this._head;
  }

  /** Number of entries currently in the cache (including not-yet-expired ones). */
  get size() {
    return this._map.size;
  }

  /**
   * Return the value for `key`, or -1 if missing or expired.
   * Access refreshes the entry's LRU position.
   * @param {*} key
   * @returns {*} value or -1
   */
  get(key) {
    if (this.capacity === 0) return -1;

    const node = this._map.get(key);
    if (node === undefined) return -1;

    // Lazy expiration check
    if (node.expiresAt !== undefined && Date.now() > node.expiresAt) {
      this._detach(node);
      this._map.delete(key);
      return -1;
    }

    // Move to front (most recently used)
    this._detach(node);
    this._attachToFront(node);

    return node.value;
  }

  /**
   * Insert or update `key` with `value`.
   * If the cache is at capacity and the key is new, the least recently used
   * entry is evicted.
   * @param {*} key
   * @param {*} value
   */
  put(key, value) {
    if (this.capacity === 0) return;

    let node = this._map.get(key);

    if (node !== undefined) {
      // Update existing — refresh value, TTL, and move to front
      node.value = value;
      node.expiresAt = this._computeExpiry();
      this._detach(node);
      this._attachToFront(node);
      return;
    }

    // Evict the LRU (tail-side) if at capacity
    if (this._map.size >= this.capacity) {
      const lru = this._tail.prev;
      this._detach(lru);
      this._map.delete(lru.key);
    }

    // Create and insert new node at front
    node = {
      key: key,
      value: value,
      expiresAt: this._computeExpiry(),
      prev: null,
      next: null,
    };
    this._map.set(key, node);
    this._attachToFront(node);
  }

  /* -------------------------------------------------- private helpers -- */

  /**
   * Compute the absolute expiry timestamp, or undefined when no TTL is active.
   */
  _computeExpiry() {
    if (this.ttlMs == null || isNaN(this.ttlMs) || this.ttlMs <= 0) {
      return undefined; // No expiration
    }
    return Date.now() + this.ttlMs;
  }

  /** Remove a node from the linked list. */
  _detach(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  /** Insert a node right after the head (MRU position). */
  _attachToFront(node) {
    node.next = this._head.next;
    node.prev = this._head;
    this._head.next.prev = node;
    this._head.next = node;
  }
}

module.exports = { LRUCache };
