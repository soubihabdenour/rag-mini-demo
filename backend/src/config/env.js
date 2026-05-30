/**
 * Validates required environment variables at startup.
 * Fails fast so misconfiguration is caught immediately.
 */
export function validateEnv() {
  const required = ['OPENAI_API_KEY'];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length > 0) {
    console.error(`[env] Missing required variables: ${missing.join(', ')}`);
    console.error('[env] Copy .env.example → .env and fill in the values.');
    process.exit(1);
  }
}
