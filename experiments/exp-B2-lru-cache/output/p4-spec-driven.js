class LRUCache {
  constructor(capacity, ttlMs) {
    this.capacity = capacity;
    this.ttlMs = ttlMs;
    this.cache = new Map();
    this.head = null;
    this.tail = null;
  }

  _isExpired(node) {
    if (this.ttlMs === undefined) return false;
    return Date.now() > node.expiry;
  }

  _removeNode(node) {
    if (node.prev) {
      node.prev.next = node.next;
    } else {
      this.head = node.next;
    }
    if (node.next) {
      node.next.prev = node.prev;
    } else {
      this.tail = node.prev;
    }
  }

  _addToHead(node) {
    node.next = this.head;
    node.prev = null;
    if (this.head) {
      this.head.prev = node;
    }
    this.head = node;
    if (!this.tail) {
      this.tail = node;
    }
  }

  _moveToHead(node) {
    this._removeNode(node);
    this._addToHead(node);
  }

  _evictLRU() {
    if (this.tail) {
      this.cache.delete(this.tail.key);
      this._removeNode(this.tail);
    }
  }

  _removeExpiredFromTail() {
    while (this.tail && this._isExpired(this.tail)) {
      this.cache.delete(this.tail.key);
      this._removeNode(this.tail);
    }
  }

  get(key) {
    const node = this.cache.get(key);
    if (!node) {
      return -1;
    }
    if (this._isExpired(node)) {
      this._removeNode(node);
      this.cache.delete(key);
      return -1;
    }
    this._moveToHead(node);
    return node.value;
  }

  put(key, value) {
    if (this.capacity === 0) return;

    const node = this.cache.get(key);

    if (node) {
      node.value = value;
      if (this.ttlMs !== undefined) {
        node.expiry = Date.now() + this.ttlMs;
      }
      this._moveToHead(node);
      return;
    }

    // Evict expired entries from the LRU (tail) side before checking capacity.
    this._removeExpiredFromTail();

    // If still at capacity, evict the true LRU.
    if (this.cache.size >= this.capacity) {
      this._evictLRU();
    }

    const newNode = {
      key: key,
      value: value,
      expiry: this.ttlMs !== undefined ? Date.now() + this.ttlMs : undefined,
      prev: null,
      next: null,
    };
    this.cache.set(key, newNode);
    this._addToHead(newNode);
  }
}

module.exports = { LRUCache };
