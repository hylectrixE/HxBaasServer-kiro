// Simple script to check if environment variables are loaded correctly
console.log('Environment Variables Check:');
console.log('VITE_THINGSBOARD_API_URL:', process.env.VITE_THINGSBOARD_API_URL);
console.log('NODE_ENV:', process.env.NODE_ENV);

// Check if .env.local is being read
const fs = require('fs');
const path = require('path');

try {
    const envLocal = fs.readFileSync(path.join(__dirname, '.env.local'), 'utf8');
    console.log('\n.env.local content:');
    console.log(envLocal);
} catch (error) {
    console.log('Error reading .env.local:', error.message);
}

// Check if Vite is configured correctly
try {
    const viteConfig = fs.readFileSync(path.join(__dirname, 'vite.config.ts'), 'utf8');
    console.log('\nVite config exists:', viteConfig.includes('defineConfig'));
} catch (error) {
    console.log('Vite config not found or error:', error.message);
}