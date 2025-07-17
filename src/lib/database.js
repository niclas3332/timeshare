import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

let pool = null;
let isInitialized = false;

// Datenbank-Konfiguration aus Umgebungsvariablen oder Standard-Werten
const dbConfig = {
  host:  '192.168.178.150',
  user: 'root',
  password:  'PaGtZhjk21042000$',
  database:  'timeshare'
};

async function getDatabase() {
  if (!pool) {
    try {
      // Erst Verbindung ohne Datenbank herstellen
      const tempConnection = await mysql.createConnection({
        host: dbConfig.host,
        user: dbConfig.user,
        password: dbConfig.password
      });
      
      // Datenbank erstellen falls nicht vorhanden
      console.log(`Creating database '${dbConfig.database}' if not exists...`);
      await tempConnection.execute(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
      await tempConnection.end();
      
      // Jetzt Pool mit Datenbank erstellen
      pool = mysql.createPool({
        host: dbConfig.host,
        user: dbConfig.user,
        password: dbConfig.password,
        database: dbConfig.database,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
      
      console.log(`✓ Connected to MySQL at ${dbConfig.host}`);
      
      // Initialisierung direkt nach Pool-Erstellung
      if (!isInitialized) {
        await initializeDatabase();
        isInitialized = true;
      }
    } catch (error) {
      console.error('Database connection error:', error.message);
      console.error('\nTroubleshooting tips:');
      console.error('1. Ensure MySQL is running on', dbConfig.host);
      console.error('2. Check that user', dbConfig.user, 'has remote access privileges');
      console.error('3. On the MySQL server, run:');
      console.error(`   GRANT ALL PRIVILEGES ON *.* TO '${dbConfig.user}'@'%' IDENTIFIED BY '${dbConfig.password || 'your_password'}';`);
      console.error('   FLUSH PRIVILEGES;');
      console.error('\nOr use environment variables:');
      console.error('   DB_HOST=localhost DB_USER=root DB_PASSWORD=yourpass npm run dev');
      throw error;
    }
  }
  
  return pool;
}

async function initializeDatabase() {
  const db = pool;
  
  try {
    // Create shared_links table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS shared_links (
        id VARCHAR(255) PRIMARY KEY,
        type VARCHAR(50) NOT NULL,
        entity_id INTEGER NOT NULL,
        entity_name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME,
        is_active BOOLEAN DEFAULT 1,
        INDEX idx_entity (entity_id, type)
      )
    `);
    console.log('✓ Table shared_links ready');
    
    // Create users table for authentication
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        email VARCHAR(255),
        role VARCHAR(50) DEFAULT 'user',
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Table users ready');
    
    // Check if admin user exists
    const [rows] = await db.execute(
      'SELECT username FROM users WHERE username = ?',
      ['admin']
    );
    
    if (rows.length === 0) {
      // Insert default admin user
      const defaultPassword = 'PaGtZhjk21042000$';
      const defaultPasswordHash = bcrypt.hashSync(defaultPassword, 10);
      
      await db.execute(`
        INSERT INTO users (username, password_hash, email, role) 
        VALUES (?, ?, ?, ?)
      `, ['admin', defaultPasswordHash, 'admin@timeshare.local', 'admin']);
      console.log('✓ Admin user created (username: admin)');
    }
    
    console.log('✓ Database initialization complete');
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}

// Shared links functions
export async function createSharedLink(type, entityId, entityName, expiresInDays = null) {
  const db = await getDatabase();
  const id = randomBytes(16).toString('hex');
  
  let expiresAt = null;
  if (expiresInDays) {
    expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);
  }
  
  await db.execute(`
    INSERT INTO shared_links (id, type, entity_id, entity_name, expires_at)
    VALUES (?, ?, ?, ?, ?)
  `, [id, type, entityId, entityName, expiresAt]);
  
  return id;
}

export async function getSharedLink(id) {
  const db = await getDatabase();
  const [rows] = await db.execute(`
    SELECT * FROM shared_links 
    WHERE id = ? AND is_active = 1 
    AND (expires_at IS NULL OR expires_at > NOW())
  `, [id]);
  
  return rows[0];
}

export async function getSharedLinks() {
  const db = await getDatabase();
  const [rows] = await db.execute(`
    SELECT * FROM shared_links 
    WHERE is_active = 1 
    ORDER BY created_at DESC
  `);
  
  return rows;
}

export async function deleteSharedLink(id) {
  const db = await getDatabase();
  const [result] = await db.execute(`
    UPDATE shared_links SET is_active = 0 WHERE id = ?
  `, [id]);
  
  return result;
}

// User authentication functions
export async function getUserByUsername(username) {
  const db = await getDatabase();
  const [rows] = await db.execute(`
    SELECT * FROM users WHERE username = ? AND is_active = 1
  `, [username]);
  
  return rows[0];
}

export async function getAllUsers() {
  const db = await getDatabase();
  const [rows] = await db.execute(`
    SELECT id, username, email, role, is_active, created_at 
    FROM users 
    ORDER BY created_at DESC
  `);
  
  return rows;
}

export async function createUser(username, password, email = null, role = 'user') {
  const db = await getDatabase();
  
  // Check if user already exists
  const existingUser = await getUserByUsername(username);
  if (existingUser) {
    throw new Error('Benutzername bereits vergeben');
  }
  
  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);
  
  const [result] = await db.execute(`
    INSERT INTO users (username, password_hash, email, role)
    VALUES (?, ?, ?, ?)
  `, [username, passwordHash, email, role]);
  
  return result.insertId;
}

export async function updateUser(id, updates) {
  const db = await getDatabase();
  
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
  
  const [result] = await db.execute(`
    UPDATE users SET ${setClause.join(', ')} 
    WHERE id = ?
  `, values);
  
  return result;
}

export async function changeUserPassword(id, newPassword) {
  const db = await getDatabase();
  const passwordHash = await bcrypt.hash(newPassword, 10);
  
  const [result] = await db.execute(`
    UPDATE users SET password_hash = ? WHERE id = ?
  `, [passwordHash, id]);
  
  return result;
}

export async function deleteUser(id) {
  const db = await getDatabase();
  const [result] = await db.execute(`
    UPDATE users SET is_active = 0 WHERE id = ?
  `, [id]);
  
  return result;
}

export default getDatabase;
