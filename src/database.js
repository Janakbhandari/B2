const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const DB_PATH = path.join(dataDir, 'gym.db');

let db = null;
let SQL = null;

/**
 * Initialize the database connection.
 * Loads existing database from disk or creates a new one.
 * @returns {Promise<object>} The database instance
 */
async function initDatabase() {
  if (db) return db;

  SQL = await initSqlJs();

  // Load existing database or create new one
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Enable foreign keys
  db.run('PRAGMA foreign_keys = ON;');

  // Create table if not exists
  db.run(`
    CREATE TABLE IF NOT EXISTS equipment (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      brand TEXT NOT NULL,
      model TEXT,
      description TEXT,
      condition TEXT NOT NULL DEFAULT 'Good' CHECK(condition IN ('New', 'Excellent', 'Good', 'Fair', 'Poor')),
      quantity INTEGER NOT NULL DEFAULT 1 CHECK(quantity >= 0),
      price REAL NOT NULL CHECK(price >= 0),
      purchase_date TEXT,
      location TEXT NOT NULL DEFAULT 'Main Floor',
      image_url TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);

  saveDatabase();
  return db;
}

/**
 * Save the in-memory database to disk.
 */
function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

/**
 * Get the database instance (must be initialized first).
 * @returns {object} The database instance
 */
function getDb() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

/**
 * Helper: Run a SELECT query and return all rows as an array of objects.
 */
function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length > 0) stmt.bind(params);
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

/**
 * Helper: Run a SELECT query and return the first row as an object.
 */
function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

/**
 * Helper: Run an INSERT/UPDATE/DELETE statement. Returns changes info.
 */
function runSql(sql, params = []) {
  db.run(sql, params);
  const changes = db.getRowsModified();
  const lastId = queryOne('SELECT last_insert_rowid() as id');
  saveDatabase();
  return { changes, lastInsertRowid: lastId ? lastId.id : null };
}

/**
 * Close the database connection.
 */
function closeDb() {
  if (db) {
    saveDatabase();
    db.close();
    db = null;
  }
}

module.exports = {
  initDatabase,
  getDb,
  saveDatabase,
  queryAll,
  queryOne,
  runSql,
  closeDb,
  DB_PATH
};
