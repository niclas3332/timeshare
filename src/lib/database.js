import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import path from 'path';

let db = null;

function getDatabase() {
  if (!db) {
    // In production with Cloudflare Workers, this might need adjustment
    const dbPath = process.env.NODE_ENV === 'production' 
      ? '/tmp/timeshare.db' 
      : path.join(process.cwd(), 'timeshare.db');
    
    db = new Database(dbPath);
    
    // Create tables if they don't exist
    initializeDatabase();
  }
  return db;
}

function initializeDatabase() {
  const db = getDatabase();
  
  // Create shared_links table
  db.exec(`
    CREATE TABLE IF NOT EXISTS shared_links (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL, -- 'project' or 'customer'
      entity_id INTEGER NOT NULL, -- project_id or customer_id
      entity_name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      expires_at DATETIME,
      is_active BOOLEAN DEFAULT 1
    )
  `);
  
  // Create users table for authentication
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      email TEXT,
      role TEXT DEFAULT 'user',
      is_active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // Insert default admin user (password: admin123)
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (username, password_hash, email, role) 
    VALUES (?, ?, ?, ?)
  `);
  
  // Hash the default password 'admin123' during initialization
  const defaultPassword = 'PaGtZhjk21042000$';
  const defaultPasswordHash = bcrypt.hashSync(defaultPassword, 10);
  insertUser.run('admin', defaultPasswordHash, 'admin@timeshare.local', 'admin');
}

// Shared links functions
export function createSharedLink(type, entityId, entityName, expiresInDays = null) {
  const db = getDatabase();
  const id = randomBytes(16).toString('hex');
  
  let expiresAt = null;
  if (expiresInDays) {
    expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);
  }
  
  const insert = db.prepare(`
    INSERT INTO shared_links (id, type, entity_id, entity_name, expires_at)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  insert.run(id, type, entityId, entityName, expiresAt?.toISOString());
  return id;
}

export function getSharedLink(id) {
  const db = getDatabase();
  const select = db.prepare(`
    SELECT * FROM shared_links 
    WHERE id = ? AND is_active = 1 
    AND (expires_at IS NULL OR expires_at > datetime('now'))
  `);
  
  return select.get(id);
}

export function getSharedLinks() {
  const db = getDatabase();
  const select = db.prepare(`
    SELECT * FROM shared_links 
    WHERE is_active = 1 
    ORDER BY created_at DESC
  `);
  
  return select.all();
}

export function deleteSharedLink(id) {
  const db = getDatabase();
  const update = db.prepare(`
    UPDATE shared_links SET is_active = 0 WHERE id = ?
  `);
  
  return update.run(id);
}

// User authentication functions
export function getUserByUsername(username) {
  const db = getDatabase();
  const select = db.prepare(`
    SELECT * FROM users WHERE username = ? AND is_active = 1
  `);
  
  return select.get(username);
}

export function getAllUsers() {
  const db = getDatabase();
  const select = db.prepare(`
    SELECT id, username, email, role, is_active, created_at 
    FROM users 
    ORDER BY created_at DESC
  `);
  
  return select.all();
}

export async function createUser(username, password, email = null, role = 'user') {
  const db = getDatabase();
  
  // Check if user already exists
  const existingUser = getUserByUsername(username);
  if (existingUser) {
    throw new Error('Benutzername bereits vergeben');
  }
  
  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);
  
  const insert = db.prepare(`
    INSERT INTO users (username, password_hash, email, role)
    VALUES (?, ?, ?, ?)
  `);
  
  const result = insert.run(username, passwordHash, email, role);
  return result.lastInsertRowid;
}

export function updateUser(id, updates) {
  const db = getDatabase();
  
  const allowedFields = ['username', 'email', 'role', 'is_active'];
  const setClause = [];
  const values = [];
  
  for (const [key, value] of Object.entries(updates)) {
    if (allowedFields.includes(key)) {
      setClause.push(`${key} = ?`);
      values.push(value);
    }
  }
  
  if (setClause.length === 0) {
    throw new Error('Keine gültigen Felder zum Aktualisieren');
  }
  
  values.push(id);
  
  const update = db.prepare(`
    UPDATE users SET ${setClause.join(', ')} 
    WHERE id = ?
  `);
  
  return update.run(...values);
}

export async function changeUserPassword(id, newPassword) {
  const db = getDatabase();
  const passwordHash = await bcrypt.hash(newPassword, 10);
  
  const update = db.prepare(`
    UPDATE users SET password_hash = ? WHERE id = ?
  `);
  
  return update.run(passwordHash, id);
}

export function deleteUser(id) {
  const db = getDatabase();
  const update = db.prepare(`
    UPDATE users SET is_active = 0 WHERE id = ?
  `);
  
  return update.run(id);
}

export default getDatabase;
