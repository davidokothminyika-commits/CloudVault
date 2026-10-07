import dotenv from 'dotenv';
import db from 'mysql2/promise';

dotenv.config();

export const pool = db.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    charset: 'utf8mb4_unicode_ci',
    waitForConnections: true
});

export async function testConnection() {
    const connection = await pool.getConnection();
    try {
        await connection.ping();
        return true;
    } finally {
        connection.release();
    }
}

export async function closePool() {
    await pool.end();
}

export default pool;