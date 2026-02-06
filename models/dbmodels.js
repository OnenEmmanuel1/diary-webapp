const db = require('../config/databsaeconfig');

// search 
function searchEntries(userId, query) {
  return new Promise((resolve, reject) => {
    const searchTerm = `%${query}%`;
    db.query('SELECT * FROM entries WHERE user_id = ? AND (title LIKE ? OR content LIKE ?) ORDER BY entry_date DESC', [userId, searchTerm, searchTerm], (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
}
function getTotalEntries(id){
  return new Promise((resolve, reject) => {
    db.query('SELECT COUNT(*) AS totalentries FROM entries WHERE user_id=?',[id],(err,result)=>{
      if (err) return reject(err);
      resolve(result[0].totalentries)
    })
  })
}

function getMood(id) {
  return new Promise((resolve, reject) => {
    db.query('SELECT mood FROM entries WHERE user_id = ? ORDER BY id DESC', [id], (err, result) => {
      if (err) return reject(err);
      if (result.length > 0 && result[0].mood) {
        resolve(result[0].mood);
      } else {
        resolve(null); // Or 'neutral', 'unknown', etc.
      }
    });
  });
}

// Get user by username
function getUserByUsername(username) {
  return new Promise((resolve, reject) => {
    db.query('SELECT * FROM users WHERE username = ?', [username], (err, result) => {
      if (err) return reject(err);
      resolve(result[0] || null); // Return null if no user
    });
  });
}

// ✅ Fixed: Get user by email
function getUserByEmail(email) {
  return new Promise((resolve, reject) => {
    db.query('SELECT * FROM users WHERE email = ?', [email], (err, result) => {
      if (err) return reject(err);
      resolve(result[0] || null);
    });
  });
}

// Get user by ID
function getUserById(id) {
  return new Promise((resolve, reject) => {
    db.query('SELECT * FROM users WHERE id = ?', [id], (err, result) => {
      if (err) return reject(err);
      resolve(result[0] || null);
    });
  });
}

// Register a new user
function registerUser(username, email, hashedPassword, profile_pic) {
  return new Promise((resolve, reject) => {
    db.query(
      'INSERT INTO users (username, email, password, profile_pic) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, profile_pic],
      (err, result) => {
        if (err) return reject(err);
        resolve(result); // Contains insertId
      }
    );
  });
}

// Check user by OAuth provider ID
function checkUserByProviderId(providerId) {
  return new Promise((resolve, reject) => {
    db.query('SELECT * FROM users WHERE provider_id = ?', [providerId], (err, result) => {
      if (err) return reject(err);
      resolve(result[0] || null);
    });
  });
}

// Create user using OAuth provider data
function createUserByProvider(email, name, photo, provider, providerId) {
  return new Promise((resolve, reject) => {
    db.query(
      'INSERT INTO users (email, username, profile_pic, provider, provider_id) VALUES (?, ?, ?, ?, ?)',
      [email, name, photo, provider, providerId],
      (err, result) => {
        if (err) return reject(err);
        resolve(result);
      }
    );
  });
}

// Check user by user ID
function checkUserByUserId(userId) {
  return new Promise((resolve, reject) => {
    db.query('SELECT * FROM users WHERE id = ?', [userId], (err, result) => {
      if (err) return reject(err);
      resolve(result[0] || null);
    });
  });
}

function userDashboard(id) {
  return new Promise((resolve, reject) => {
    db.query('SELECT * FROM entries WHERE user_id = ?', [id], (err, result) => {
      if (err) return reject(err);
      resolve(result[0]); // ✅ Return all entries
    });
  });
}
function makeNewEntries(userId, title, content, entryDate, mood){
  return new Promise((resolve, reject) => {
    db.query('INSERT INTO entries (user_id, title, content, entry_date, mood) VALUES (?, ?, ?, ?,?)',[userId, title, content, entryDate, mood],(err,result)=>{
      if (err) return reject(err);
      resolve(result)
    })
  })
}

function getAllEntries(id) {
  return new Promise((resolve, reject) => {
    db.query('SELECT * FROM entries WHERE user_id = ?', [id], (err, result) => {
      if (err) return reject(err);
      resolve(result); // ✅ Return all entries
    });
  });
}

function deleteEntryById(entryId, userId) {
  return new Promise((resolve, reject) => {
    db.query(
      'DELETE FROM entries WHERE id = ? AND user_id = ?',
      [entryId, userId],
      (err, result) => {
        if (err) return reject(err);
        resolve(result);
      }
    );
  });
}

function getEntryById(entryId, userId) {
  return new Promise((resolve, reject) => {
    db.query('SELECT * FROM entries WHERE id = ? AND user_id = ?', [entryId, userId], (err, result) => {
      if (err) return reject(err);
      resolve(result[0] || null);
    });
  });
}

function checkUserByEmail(email) {
  return new Promise((resolve, reject) => {
    db.query("SELECT * FROM users WHERE email = ?", [email], (err,result)=>{
      if (err) return reject(err);
      resolve(result);
    })
  });
}


function getEntryFrequency(userId) {
  return new Promise((resolve, reject) => {
    db.query(
      `SELECT created_at AS date, COUNT(*) AS count
       FROM entries
       WHERE user_id = ?
       GROUP BY DATE(created_at)
       ORDER BY date ASC`,
      [userId],
      (err, result) => {
        if (err) return reject(err);

        // Format for Chart.js
        const labels = result.map(row => row.date.toISOString().split('T')[0]);
        const values = result.map(row => row.count);

        resolve({ labels, values });
      }
    );
  });
}
function getEntryFrequency(userId) {
  return new Promise((resolve, reject) => {
    db.query(
      `SELECT DATE(created_at) AS date, COUNT(*) AS count
       FROM entries
       WHERE user_id = ?
       GROUP BY DATE(created_at)
       ORDER BY date ASC`,
      [userId],
      (err, result) => {
        if (err) return reject(err);

        // Format for Chart.js
        const labels = result.map(row => row.date.toISOString().split('T')[0]);
        const values = result.map(row => row.count);

        resolve({ labels, values });
      }
    );
  });
}

function updateUser(username,email,profile,userid){
  return new Promise((resolve,reject)=>{
    db.query('UPDATE users SET username = ?, email = ?, profile_pic = ? WHERE id = ?',[username,email,profile,userid],(err,result)=>{
      if (err) return reject(err);
      resolve(result)
    })
  })
}
function deleteAccount(userid){
  new Promise((resolve, reject) => {
    db.query('DELETE FROM users WHERE id = ?',[userid],(err,result)=>{
      if (err) return reject(err);
      resolve(result[0])
    })
  })
}

function lastlogin(userid,log){
  return new Promise((resolve, reject) => {
    db.query(`UPDATE users SET last_login = ? WHARE id = ?`, [log,userid],(err,result)=>{
      if (err) return reject(err);
      resolve(result)
    })
  })
}


module.exports = {
  getMood,
  lastlogin,
  updateUser,
  getUserById,
  registerUser,
  getEntryById,
  getAllEntries,
  userDashboard,
  searchEntries,
  deleteAccount,
  makeNewEntries,
  getUserByEmail,
  deleteEntryById,
  getTotalEntries,
  checkUserByEmail,
  getEntryFrequency,
  getUserByUsername,
  checkUserByUserId,
  createUserByProvider,
  checkUserByProviderId
};
