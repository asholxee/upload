const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    db.run(`
    CREATE TABLE IF NOT EXISTS files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      originalname TEXT NOT NULL,
      mimetype TEXT NOT NULL,
      size INTEGER NOT NULL,
      uploadDate DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

const addFile = (fileData) => {
    return new Promise((resolve, reject) => {
        const { filename, originalname, mimetype, size } = fileData;
        db.run(
            `INSERT INTO files (filename, originalname, mimetype, size) VALUES (?, ?, ?, ?)`,
            [filename, originalname, mimetype, size],
            function (err) {
                if (err) reject(err);
                else resolve({ id: this.lastID, ...fileData });
            }
        );
    });
};

const getAllFiles = () => {
    return new Promise((resolve, reject) => {
        db.all(`SELECT * FROM files ORDER BY uploadDate DESC`, [], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

const getFileById = (id) => {
    return new Promise((resolve, reject) => {
        db.get(`SELECT * FROM files WHERE id = ?`, [id], (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};

const deleteFile = (id) => {
    return new Promise((resolve, reject) => {
        db.run(`DELETE FROM files WHERE id = ?`, [id], function (err) {
            if (err) reject(err);
            else resolve({ changes: this.changes });
        });
    });
};

module.exports = {
    db,
    addFile,
    getAllFiles,
    getFileById,
    deleteFile
};
