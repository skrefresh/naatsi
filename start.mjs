// Hostinger / self-host entrypoint.
// Loads .env (if present) before starting the built Node server,
// so hosting panels that only run a single startup file still get env vars.
import 'dotenv/config';

const port = process.env.PORT || process.env.NITRO_PORT || 3000;
console.log(`Starting Naat.si server on port ${port}...`);

await import('./.output/server/index.mjs');
