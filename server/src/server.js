import { connectDatabase } from "./config/db.js";
import { runMigrations } from "./config/migrate.js";
import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { seedDemoData } from "./services/seedService.js";

async function startServer() {
  try {
    await connectDatabase();
    await runMigrations();

    if (env.seedDemoData) {
      await seedDemoData();
    }

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`Server running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

startServer();
