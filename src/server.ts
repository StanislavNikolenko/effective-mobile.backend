import { appDataSource } from "./config/data-source";
import { env } from "./config/env";
import { app } from "./app";

const bootstrap = async (): Promise<void> => {
  await appDataSource.initialize();
  app.listen(env.port, () => {
    console.log(`Server started on port ${env.port}`);
  });
};

bootstrap().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
