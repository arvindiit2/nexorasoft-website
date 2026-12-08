const mongoose = require('mongoose');
const path = require('path');
const readline = require('readline');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Admin = require('../models/Admin');
const { hashPassword } = require('../utils/password');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/nexoraindia';
const MIN_PASSWORD_LENGTH = 6;

function parseArgs(argv) {
  const args = argv.slice(2);
  let email = '';
  let password = '';

  for (const arg of args) {
    if (arg.startsWith('--email=')) {
      email = arg.slice('--email='.length);
    } else if (arg.startsWith('--password=')) {
      password = arg.slice('--password='.length);
    } else if (!email) {
      email = arg;
    } else if (!password) {
      password = arg;
    }
  }

  return {
    email: email.trim().toLowerCase(),
    password,
  };
}

function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function resolveCredentials() {
  const cli = parseArgs(process.argv);
  const envEmails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const envPassword = process.env.ADMIN_PASSWORD || '';

  if (cli.email && cli.password) {
    return [{ email: cli.email, password: cli.password }];
  }

  if (!cli.email && envEmails.length > 0 && envPassword) {
    return envEmails.map((email) => ({ email, password: envPassword }));
  }

  if (cli.email && envPassword) {
    return [{ email: cli.email, password: envPassword }];
  }

  if (!process.stdin.isTTY) {
    throw new Error(
      'Missing admin credentials. Pass "<email> <password>" as CLI arguments or set ADMIN_EMAILS and ADMIN_PASSWORD in server/.env.'
    );
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const defaultEmail = cli.email || envEmails[0] || '';
    const emailPrompt = defaultEmail ? `Admin email (${defaultEmail}): ` : 'Admin email: ';
    const enteredEmail = cli.email || (await ask(rl, emailPrompt)).trim().toLowerCase() || defaultEmail;
    const enteredPassword = cli.password || (await ask(rl, 'Admin password (min 6 chars): '));
    return [{ email: enteredEmail, password: enteredPassword }];
  } finally {
    rl.close();
  }
}

async function seedAdmins() {
  try {
    const entries = await resolveCredentials();

    for (const entry of entries) {
      if (!entry.email || !entry.email.includes('@')) {
        throw new Error(`Invalid admin email: "${entry.email}"`);
      }
      if (!entry.password || entry.password.length < MIN_PASSWORD_LENGTH) {
        throw new Error(`Password for ${entry.email} must be at least ${MIN_PASSWORD_LENGTH} characters`);
      }
    }

    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB...');

    for (const { email, password } of entries) {
      const existing = await Admin.findOne({ email });
      const passwordHash = hashPassword(password);

      if (existing) {
        existing.passwordHash = passwordHash;
        await existing.save();
        console.log(`Updated admin password for: ${email}`);
      } else {
        await Admin.create({ email, passwordHash, role: 'admin' });
        console.log(`Created admin account: ${email}`);
      }
    }

    console.log('Admin seeding completed.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Admin seeding failed:', err.message);
    try {
      await mongoose.disconnect();
    } catch {}
    process.exit(1);
  }
}

seedAdmins();

