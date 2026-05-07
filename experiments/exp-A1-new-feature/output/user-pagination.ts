export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface QueryOptions {
  search?: string;
  page?: number;
  pageSize?: number;
  sortBy?: keyof User;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse {
  data: User[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function paginateUsers(users: User[], options: QueryOptions): PaginatedResponse {
  // Step 1: Search — case-insensitive substring match on name AND email
  let filtered: User[] = users;
  if (options.search !== undefined && options.search !== '') {
    const searchLower: string = options.search.toLowerCase();
    filtered = users.filter(
      (user: User): boolean =>
        user.name.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower)
    );
  }

  // Step 2: Sort — applied before pagination
  if (options.sortBy !== undefined) {
    const sortOrder: 'asc' | 'desc' = options.sortOrder ?? 'asc';
    const multiplier: number = sortOrder === 'desc' ? -1 : 1;
    filtered = [...filtered].sort((a: User, b: User): number => {
      const aVal: string | number = a[options.sortBy!];
      const bVal: string | number = b[options.sortBy!];

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return multiplier * (aVal - bVal);
      }
      return multiplier * String(aVal).localeCompare(String(bVal));
    });
  }

  // Step 3: Sanitize pagination parameters
  let page: number = options.page ?? 1;
  let pageSize: number = options.pageSize ?? 5;

  if (page < 1) {
    page = 1;
  }
  if (pageSize < 1) {
    pageSize = 5;
  }

  const total: number = filtered.length;
  const totalPages: number = total === 0 ? 0 : Math.ceil(total / pageSize);

  const startIndex: number = (page - 1) * pageSize;
  const data: User[] = filtered.slice(startIndex, startIndex + pageSize);

  return {
    data,
    total,
    page,
    pageSize,
    totalPages,
  };
}
