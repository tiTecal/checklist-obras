const app = require("./app");
const env = require("./config/env");
const logger = require("./utils/logger");

app.listen(env.port, () => {
  logger.info(`API TECAL Engenharia rodando na porta ${env.port} (${env.nodeEnv})`);
});
