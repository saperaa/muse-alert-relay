import { app } from './app.js';
import { config } from './config.js';

app.listen(config.port, () => {
  console.log(`muse-alert-relay listening on :${config.port}`);
  console.log(`upstream: ${config.upstreamBaseUrl}`);
});
