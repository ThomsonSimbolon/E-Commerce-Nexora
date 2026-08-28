import sequelize from './connection';
import './models/index';
import { config } from '../common/config';

export const syncDatabase = async (overrideForce?: boolean): Promise<void> => {
  if (!config.db.sync.enabled) {
    console.log('ℹ️ Database sync disabled (DB_SYNC_ENABLED=false)');
    return;
  }

  const force = overrideForce ?? config.db.sync.force;
  const alter = force ? false : config.db.sync.alter;

  try {
    await sequelize.sync({ force, alter });
    console.log(`✅ Database tables synced (force=${force}, alter=${alter})`);
  } catch (error) {
    console.error('❌ Database sync failed:', error);
    throw error;
  }
};

export default syncDatabase;
