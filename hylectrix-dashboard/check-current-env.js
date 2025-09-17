#!/usr/bin/env node

/**
 * Check which environment configuration is currently active
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 Current Environment Configuration Check');
console.log('==========================================');

// Check which env files exist
const envFiles = [
  { name: '.env', priority: 1 },
  { name: '.env.local', priority: 2 },
  { name: '.env.development', priority: 3 },
  { name: '.env.development.local', priority: 4 }
];

console.log('\n📁 Environment Files (in loading order):');

const existingFiles = [];
envFiles.forEach(({ name, priority }) => {
  const filePath = path.join(__dirname, name);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${name} (priority ${priority})`);
    existingFiles.push({ name, priority, path: filePath });
  } else {
    console.log(`❌ ${name} (not found)`);
  }
});

// Show the final configuration that would be used
console.log('\n🎯 Final Configuration (after merging):');

const finalConfig = {};

// Load files in order (later files override earlier ones)
existingFiles
  .sort((a, b) => a.priority - b.priority)
  .forEach(({ name, path: filePath }) => {
    console.log(`\n📄 Loading ${name}:`);
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
        const [key, ...valueParts] = trimmed.split('=');
        const value = valueParts.join('=');
        if (key.startsWith('VITE_')) {
          finalConfig[key] = value;
          console.log(`   ${key}=${value}`);
        }
      }
    });
  });

console.log('\n🏆 FINAL ACTIVE CONFIGURATION:');
console.log('================================');

Object.entries(finalConfig).forEach(([key, value]) => {
  console.log(`${key}=${value}`);
});

// Determine which server we're connecting to
const host = finalConfig.VITE_THINGSBOARD_HOST || 'localhost:8080';
const url = finalConfig.VITE_THINGSBOARD_URL || `http://${host}`;

console.log('\n🌐 SERVER CONNECTION:');
console.log(`Host: ${host}`);
console.log(`URL: ${url}`);
console.log(`Server Type: ${host.includes('demo.thingsboard.io') ? '🌍 Demo Server' : '🏠 Local Server'}`);