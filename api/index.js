// Serverless entry point (Vercel). The same express app that runs locally is
// exported as a Node handler, so /mcp behaves identically in both places.
import app from '../src/app.js';

export default app;
