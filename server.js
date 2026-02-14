
import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import crypto from 'crypto';
import 'dotenv/config';

const app = express();
app.use(cors());
app.use(express.json());

// Password Security Helpers
const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  // Use pbkdf2 with 1000 iterations and sha512
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
};

const verifyPassword = (password, storedValue) => {
  if (!storedValue || !storedValue.includes(':')) {
    console.error('QuickBite: Stored password format is invalid');
    return false;
  }
  try {
    const [salt, hash] = storedValue.split(':');
    const checkHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
    return hash === checkHash;
  } catch (e) {
    console.error('QuickBite: Verification error', e);
    return false;
  }
};

// Create pool with environment variables
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'YourStrongPassword',
  database: process.env.DB_NAME || 'quickbite_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 10000
};

let pool;

async function initDB() {
  try {
    pool = mysql.createPool(dbConfig);
    console.log('QuickBite: Initializing Database Pool...');
    
    const connection = await pool.getConnection();
    
    // Use TEXT for password to ensure no truncation of long hashes
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password TEXT NOT NULL,
        address TEXT,
        avatar TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Add orders table if missing
    await connection.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        restaurant_id VARCHAR(255) NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        address TEXT,
        status VARCHAR(50) DEFAULT 'confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('QuickBite: Database tables verified');
    connection.release();
  } catch (e) {
    console.error('QuickBite: Database Initialization Failed', e);
  }
}

initDB();

app.get('/', (req, res) => {
  res.send(`
    <div style="font-family: sans-serif; padding: 60px; text-align: center; background: #fafafa; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center;">
      <div style="background: white; padding: 40px; border-radius: 24px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); max-width: 500px; width: 100%;">
        <div style="width: 60px; height: 60px; background: #ea580c; border-radius: 16px; margin: 0 auto 24px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 900; font-size: 32px;">Q</div>
        <h1 style="color: #111; margin-bottom: 8px; letter-spacing: -1px;">QuickBite API Online</h1>
        <p style="color: #666; line-height: 1.6;">The backend server and secure user database are running.</p>
        <div style="margin: 32px 0; padding: 20px; background: #fff7ed; border-radius: 16px; border: 1px solid #ffedd5;">
          <p style="font-size: 14px; color: #c2410c; font-weight: bold;">Security Status: Optimized (PBKDF2-SHA512)</p>
        </div>
      </div>
    </div>
  `);
});

// Auth: Signup with Hashing and Normalization
app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // Normalize email: trim and lowercase
    const cleanEmail = email.trim().toLowerCase();
    const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=ea580c&color=fff`;
    
    // Hash the password before storage
    const hashedPassword = hashPassword(password || 'default_pass');
    
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, avatar) VALUES (?, ?, ?, ?)',
      [name, cleanEmail, hashedPassword, avatar]
    );

    console.log(`QuickBite: New user registered: ${cleanEmail}`);

    res.status(201).json({
      id: result.insertId.toString(),
      name,
      email: cleanEmail,
      avatar,
      address: ''
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Email already exists' });
    }
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Auth: Login with Verification and Normalization
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Normalize email for lookup
    const cleanEmail = email.trim().toLowerCase();
    
    // 1. Find user by normalized email
    const [rows] = await pool.query(
      'SELECT id, name, email, password, avatar, address FROM users WHERE email = ?',
      [cleanEmail]
    );

    if (rows.length === 0) {
      console.warn(`QuickBite: Login failed - user not found: ${cleanEmail}`);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = rows[0];

    // 2. Verify hashed password
    const isValid = verifyPassword(password, user.password);

    if (!isValid) {
      console.warn(`QuickBite: Login failed - password mismatch: ${cleanEmail}`);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    console.log(`QuickBite: User logged in: ${cleanEmail}`);

    res.json({
      id: user.id.toString(),
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      address: user.address || ''
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/health', async (req, res) => {
  try {
    if (!pool) throw new Error('Pool not initialized');
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'error', message: error.message });
  }
});

app.get('/api/restaurants', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        r.id as res_id, r.name as res_name, r.rating, r.deliveryTime, r.minOrder, r.image as res_image, r.categories, r.isPromoted,
        d.id as dish_id, d.name as dish_name, d.price, d.description, d.image as dish_image, d.category as dish_cat
      FROM restaurants r
      LEFT JOIN dishes d ON r.id = d.restaurant_id
    `);
    
    const restaurantsMap = rows.reduce((acc, row) => {
      if (!acc[row.res_id]) {
        acc[row.res_id] = {
          id: row.res_id,
          name: row.res_name,
          rating: row.rating,
          deliveryTime: row.deliveryTime,
          minOrder: row.minOrder,
          image: row.res_image,
          categories: typeof row.categories === 'string' ? JSON.parse(row.categories) : (row.categories || []),
          isPromoted: !!row.isPromoted,
          menu: []
        };
      }
      if (row.dish_id) {
        acc[row.res_id].menu.push({
          id: row.dish_id,
          name: row.dish_name,
          price: parseFloat(row.price),
          description: row.description,
          image: row.dish_image,
          category: row.dish_cat
        });
      }
      return acc;
    }, {});
    res.json(Object.values(restaurantsMap));
  } catch (error) {
    console.error('Fetch restaurants error:', error);
    res.status(500).json({ error: 'Fetch failed' });
  }
});

app.post('/api/orders', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { restaurantId, total, address, items } = req.body;
    await connection.beginTransaction();
    const [result] = await connection.query(
      'INSERT INTO orders (restaurant_id, total, address, status) VALUES (?, ?, ?, ?)',
      [restaurantId, total, address, 'confirmed']
    );
    await connection.commit();
    res.status(201).json({ success: true, orderId: result.insertId });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Order creation error:', error);
    res.status(500).json({ success: false });
  } finally {
    if (connection) connection.release();
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Secure API on port ${PORT}`));
