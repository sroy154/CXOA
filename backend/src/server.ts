import { getConfig } from './config.js';
import { createDatabase } from './database.js';
import { buildApp } from './app.js';
const config = getConfig();
const app = buildApp(createDatabase(config.DATABASE_URL),config.DEV_API_TOKEN);
try { await app.listen({host:config.HOST,port:config.PORT}); }
catch (err) { app.log.error(err); process.exitCode=1; await app.close(); }
