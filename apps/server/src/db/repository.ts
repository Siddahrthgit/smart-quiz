export interface Repository<T> {
  findById(id: string): T | undefined;
  list(): T[];
  insert(value: T): T;
  update(id: string, value: T): T | undefined;
  remove(id: string): boolean;
}

export interface TransactionContext {
  run<T>(work: () => T): T;
}

/**
 * Domain repositories are intentionally small. Route handlers should depend
 * on domain operations/repositories rather than knowing the persistence
 * representation. The current Store implementation can be migrated behind
 * these contracts without replacing the working application.
 */
export interface IiaRepositories {
  users: Repository<unknown>;
  projects: Repository<unknown>;
  conversations: Repository<unknown>;
  spreadsheets: Repository<unknown>;
  inventory: Repository<unknown>;
  documents: Repository<unknown>;
}
