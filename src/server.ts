import app from "./app";
import config from "./config";
import { initDB } from "./db";

const main = async () => {
  try {
    await initDB();
    console.log("DB setup successfully");

    app.listen(config.port, () => {
      console.log(`EventHive server running on ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to initialize DB:", error);
  }
};

main();
