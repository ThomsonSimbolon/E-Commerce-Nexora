import { Sequelize } from 'sequelize';
import mysql from 'mysql2/promise';
import { config } from '../common/config';

// ─── Auto-Create Database if Not Exists ─────────────────────────────────────
export const ensureDatabaseExists = async (): Promise<void> => {
  try {
    const connection = await mysql.createConnection({
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
    });
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${config.db.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    );
    await connection.end();
    console.log(`✅ Database "${config.db.name}" verified / created.`);
  } catch (error: any) {
    console.warn(`⚠️  Auto-create database failed (will attempt standard connect):`, error?.message || error);
  }
};

const sequelize = new Sequelize(config.db.name, config.db.user, config.db.password, {
  host: config.db.host,
  port: config.db.port,
  dialect: config.db.dialect,
  logging: config.app.env === 'development' ? console.log : false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
});

export const connectDatabase = async (): Promise<void> => {
  try {
    // 1. Ensure database exists in MySQL server
    await ensureDatabaseExists();

    // 2. Authenticate Sequelize connection
    await sequelize.authenticate();
    console.log('✅ MySQL database connected successfully');
  } catch (error) {
    console.error('❌ Unable to connect to MySQL database:', error);
    process.exit(1);
  }
};

export default sequelize;
