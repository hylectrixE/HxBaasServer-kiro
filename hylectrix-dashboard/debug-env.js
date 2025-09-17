#!/usr/bin/env node

/**
 * Debug script to check environment variables
 */

console.log('🔍 Environment Variables Debug');
console.log('================================');

// Check Node.js environment variables
console.log('\n📋 Node.js Process Environment:');
console.log('VITE_THINGSBOARD_HOST:', process.env.VITE_THINGSBOARD_HOST);
console.log('VITE_THINGSBOARD_URL:', process.env.VITE_THINGSBOARD_URL);
console.log('VITE_THINGSBOARD_API_URL:', process.env.VITE_THINGSBOARD_API_URL);
console.log('VITE_API_BASE_URL:', process.env.VITE_API_BASE_URL);

// Load dotenv to check .env files
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('\n📁 Environment Files Check:');

const envFiles = [
  '.env',
  '.env.local', 
  '.env.development',
  '.env.production'
];

envFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} exists`);
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n').filter(line => 
      line.trim() && 
      !line.trim().startsWith('#') && 
      line.includes('VITE_THINGSBOARD')
    );
    lines.forEach(line => console.log(`   ${line.trim()}`));
  } else {
    console.log(`❌ ${file} not found`);
  }
});

// Check what the application would actually use
console.log('\n🎯 Application URL Resolution:');

const getThingsBoardUrl = () => {
  const host = process.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
  const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
  return process.env.VITE_THINGSBOARD_URL || `${protocol}://${host}`;
};

console.log('Resolved ThingsBoard URL:', getThingsBoardUrl());
console.log('Host detected:', process.env.VITE_THINGSBOARD_HOST || 'localhost:8080');
console.log('Protocol would be:', (process.env.VITE_THINGSBOARD_HOST || 'localhost:8080').includes('demo.thingsboard.io') ? 'https' : 'http');