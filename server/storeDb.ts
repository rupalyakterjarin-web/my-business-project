import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  INITIAL_CAMPAIGNS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from '../src/data/seedCatalog.ts';
import type {
  ContactInquiry,
  CustomerUser,
  Order,
  Product,
  PromoCampaign,
} from '../src/types/store.ts';

export interface StoredUserRecord extends CustomerUser {
  passwordSalt: string;
  passwordHash: string;
}

export interface StoreDatabase {
  products: Product[];
  orders: Order[];
  campaigns: PromoCampaign[];
  users: StoredUserRecord[];
  inquiries: ContactInquiry[];
  adminCredential: {
    salt: string;
    hash: string;
    claimedAt: string;
  } | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'noorea-store.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

let dbCache: StoreDatabase | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function createInitialDb(): StoreDatabase {
  return {
    products: structuredClone(INITIAL_PRODUCTS),
    orders: structuredClone(INITIAL_ORDERS),
    campaigns: structuredClone(INITIAL_CAMPAIGNS),
    users: [],
    inquiries: [],
    adminCredential: null,
  };
}

export function loadDatabase(): StoreDatabase {
  if (dbCache) {
    return dbCache;
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreDatabase>;
      dbCache = {
        products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : structuredClone(INITIAL_PRODUCTS),
        orders: Array.isArray(parsed.orders) ? parsed.orders : structuredClone(INITIAL_ORDERS),
        campaigns: Array.isArray(parsed.campaigns) && parsed.campaigns.length > 0 ? parsed.campaigns : structuredClone(INITIAL_CAMPAIGNS),
        users: Array.isArray(parsed.users) ? parsed.users : [],
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        adminCredential: parsed.adminCredential ?? null,
      };
      return dbCache;
    } catch {
      dbCache = createInitialDb();
      persistDatabaseSync(dbCache);
      return dbCache;
    }
  }
  dbCache = createInitialDb();
  persistDatabaseSync(dbCache);
  return dbCache;
}

function persistDatabaseSync(db: StoreDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function saveDatabase(db: StoreDatabase): Promise<void> {
  dbCache = db;
  writeQueue = writeQueue.then(() => {
    persistDatabaseSync(db);
  });
  return writeQueue;
}

export function hashPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export interface SessionPayload {
  sub: string;
  role: 'customer' | 'admin';
  email: string;
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const body = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    if (parsed.role !== 'customer' && parsed.role !== 'admin') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function toPublicUser(user: StoredUserRecord): CustomerUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    city: user.city,
    address: user.address,
    role: user.role,
    wishlistIds: user.wishlistIds,
    createdAt: user.createdAt,
  };
}

export function normalizeBdPhone(raw: string): string {
  return raw.replace(/[\s\-+]/g, '').replace(/^88/, '');
}

export function isSafeImagePath(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/images/') || trimmed.startsWith('/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
