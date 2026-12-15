const fs = require('fs');
const path = require('path');

const rawApiUrl = (
  process.env.API_BASE_URL ||
  process.env.BACKEND_URL ||
  process.env.VITE_API_URL ||
  ''
).trim();

const normalizedApiUrl = rawApiUrl.replace(/\/+$/, '');
const configPath = path.join(__dirname, 'config.js');

if (normalizedApiUrl) {
  const content = `window.ARDOR_CONFIG = {\n  API_BASE_URL: ${JSON.stringify(normalizedApiUrl)}\n};\n`;
  fs.writeFileSync(configPath, content, 'utf8');
  console.log(`Generated frontend/config.js with API_BASE_URL=${normalizedApiUrl}`);
} else if (!fs.existsSync(configPath)) {
  const defaultContent = `window.ARDOR_CONFIG = {\n  API_BASE_URL: ''\n};\n`;
  fs.writeFileSync(configPath, defaultContent, 'utf8');
  console.log('Generated default frontend/config.js with empty API_BASE_URL');
} else {
  console.log('API_BASE_URL env var not set; keeping existing frontend/config.js');
}
