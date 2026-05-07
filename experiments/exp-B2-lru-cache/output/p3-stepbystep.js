/**
 * LRU Cache with TTL expiration
 *
 * Design:
 * ┌─────────────────────────────────────────────────────┐
 * │  HashMap (Map)           Doubly Linked List          │
 * │  key → Node               head ↔ ... ↔ tail          │
 * │  O(1) lookup              MRU at head, LRU at tail   │
 * └─────────────────────────────────────────────────────┘
 *
 * Core data structures:
 *  - `Map<key, Node>`  → O(1) key-to-node lookup
 *  - Doubly linked list → O(1) insert/remove for LRU order
 *  - Sentinel head/tail → eliminate null-check edge cases
 *
 * Each Node stores:
 *  - key, value             → payload
 *  - expiresAt              → absolute timestamp (ms); null if no TTL
 *  - prev, next             → doubly linked list pointers
 *
 * Operations:
 *  - get(key):  lookup in Map → check TTL → move to head (mark as MRU)
 *  - put(key):  if exists, update + move to head
 *               if at capacity, evict LRU from tail before inserting
 *  - TTL:       lazy eviction — check expiry on get()
 *               ttl=0 means "never expires"
 *
 * Time complexity: all operations O(1)
 * Space complexity: O(capacity)
 */

class LRUCache {
  /**
   * @param {number} capacity - Maximum number of entries
   * @param {number} [ttlMs=0] - Time-to-live in milliseconds; 0 means no expiration
   */
  constructor(capacity, ttlMs = 0) {
    this.capacity = capacity;
    this.ttlMs = ttlMs;

    // HashMap: key → Node
    this._cache = new Map();

    // Sentinel nodes for the doubly linked list
    // Head = MRU side, Tail = LRU side
    this._head = { key: null, value: null, expiresAt: null, prev: null, next: null };
    this._tail = { key: null, value: null, expiresAt: null, prev: null, next: null };
    this._head.next = this._tail;
    this._tail.prev = this._head;
  }

  /**
   * Current number of (non-expired) entries in the cache.
   * This is a getter so it reflects lazy TTL expiry.
   */
  get size() {
    // Count live nodes by walking the list (or use _cache.size minus expired).
    // Since we do lazy expiry, _cache.size is the upper bound.
    // We walk and clean stale entries to give an accurate count.
    this._purgeExpired();
    return this._cache.size;
  }

  /**
   * Retrieve a value by key. Returns -1 if the key does not exist or has expired.
   * @param {*} key
   * @returns {*} value or -1
   */
  get(key) {
    const node = this._cache.get(key);
    if (!node) {
      return -1;
    }

    // Check TTL expiration (lazy eviction)
    if (this._isExpired(node)) {
      this._removeNode(node);
      this._cache.delete(node.key);
      return -1;
    }

    // Mark as most recently used
    this._moveToHead(node);
    return node.value;
  }

  /**
   * Insert or update a key-value pair.
   * If the key already exists, its value is updated and it becomes MRU.
   * If at capacity, the LRU entry is evicted before inserting.
   * @param {*} key
   * @param {*} value
   */
  put(key, value) {
    // Capacity 0: store nothing
    if (this.capacity <= 0) {
      return;
    }

    const existing = this._cache.get(key);

    if (existing) {
      // Update existing entry
      existing.value = value;
      existing.expiresAt = this._computeExpiry();
      this._moveToHead(existing);
      return;
    }

    // Evict if at capacity
    if (this._cache.size >= this.capacity) {
      this._evictLRU();
    }

    // Create and insert new node
    const node = {
      key,
      value,
      expiresAt: this._computeExpiry(),
      prev: null,
      next: null,
    };
    this._cache.set(key, node);
    this._addToHead(node);
  }

  // ── Private helpers ──────────────────────────────────────────

  /**
   * Compute absolute expiry timestamp. Returns null if ttlMs is 0 (no expiry).
   */
  _computeExpiry() {
    return this.ttlMs > 0 ? Date.now() + this.ttlMs : null;
  }

  /**
   * Check whether a node's TTL has elapsed.
   */
  _isExpired(node) {
    return node.expiresAt !== null && Date.now() >= node.expiresAt;
  }

  /**
   * Evict the least recently used entry (the node just before the tail sentinel).
   */
  _evictLRU() {
    // First, try to find and remove an expired entry from the LRU side
    if (this._evictOneExpired()) {
      return;
    }

    // Remove the true LRU node (closest to tail)
    const lru = this._tail.prev;
    if (lru === this._head) {
      return; // list is empty
    }
    this._removeNode(lru);
    this._cache.delete(lru.key);
  }

  /**
   * Walk from tail (LRU) toward head and remove the first expired node.
   * Returns true if an expired node was found and removed.
   */
  _evictOneExpired() {
    let node = this._tail.prev;
    while (node !== this._head) {
      if (this._isExpired(node)) {
        this._removeNode(node);
        this._cache.delete(node.key);
        return true;
      }
      node = node.prev;
    }
    return false;
  }

  /**
   * Remove all expired entries from the cache.
   */
  _purgeExpired() {
    // Collect keys of expired nodes, then delete
    const expiredKeys = [];
    for (const [key, node] of this._cache) {
      if (this._isExpired(node)) {
        expiredKeys.push(key);
      }
    }
    for (const key of expiredKeys) {
      const node = this._cache.get(key);
      if (node) {
        this._removeNode(node);
        this._cache.delete(key);
      }
    }
  }

  /**
   * Remove a node from the doubly linked list.
   */
  _removeNode(node) {
    const prev = node.prev;
    const next = node.next;
    if (prev) prev.next = next;
    if (next) next.prev = prev;
  }

  /**
   * Insert a node immediately after the head sentinel (MRU position).
   */
  _addToHead(node) {
    node.prev = this._head;
    node.next = this._head.next;
    this._head.next.prev = node;
    this._head.next = node;
  }

  /**
   * Move an existing node to the head (MRU position).
   */
  _moveToHead(node) {
    this._removeNode(node);
    this._addToHead(node);
  }
}

module.exports = LRUCache;
