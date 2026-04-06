const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

function readDotEnvValue(key) {
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    return undefined;
  }

  const content = fs.readFileSync(envPath, 'utf8');
  const line = content
    .split(/\r?\n/)
    .find((entry) => entry.startsWith(`${key}=`) && !entry.startsWith(`#`));

  return line ? line.slice(key.length + 1) : undefined;
}

function readDotEnvCandidates(key) {
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    return [];
  }

  const content = fs.readFileSync(envPath, 'utf8');
  return content
    .split(/\r?\n/)
    .filter((entry) => entry.includes(`${key}=`))
    .map((entry) => entry.replace(/^#\s*/, ''))
    .filter((entry) => entry.startsWith(`${key}=`))
    .map((entry) => entry.slice(key.length + 1));
}

function parseArgs(argv) {
  const values = {};

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith('--')) continue;

    const separator = token.indexOf('=');
    if (separator !== -1) {
      values[token.slice(2, separator)] = token.slice(separator + 1);
      continue;
    }

    const key = token.slice(2);
    const next = argv[index + 1];
    if (next && !next.startsWith('--')) {
      values[key] = next;
      index += 1;
    } else {
      values[key] = true;
    }
  }

  return values;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const mongoUriCandidates = [
    args.uri,
    process.env.MONGODB_URI,
    readDotEnvValue('MONGODB_URI'),
    ...readDotEnvCandidates('MONGODB_URI'),
  ].filter(Boolean);

  if (mongoUriCandidates.length === 0) {
    throw new Error('MONGODB_URI is required. Pass --uri or set it in .env.');
  }

  const email = String(
    args.email || process.env.ADMIN_EMAIL || 'admin@oushadhichain.local',
  )
    .trim()
    .toLowerCase();
  const password = String(
    args.password || process.env.ADMIN_PASSWORD || 'Admin@123456',
  );
  const name = String(args.name || process.env.ADMIN_NAME || 'Administrator').trim();
  const image = args.image || process.env.ADMIN_IMAGE || undefined;

  const userSchema = new mongoose.Schema(
    {
      email: { type: String, required: true, unique: true, lowercase: true },
      passwordHash: { type: String, default: null },
      authProvider: { type: String, enum: ['EMAIL', 'GOOGLE'], required: true },
      role: {
        type: String,
        enum: ['ADMIN', 'CUSTOMER', 'COLLECTOR', 'LAB', 'MANUFACTURER'],
        required: true,
      },
      verificationStatus: {
        type: String,
        enum: ['PENDING', 'VERIFIED'],
        default: 'PENDING',
      },
      name: { type: String, trim: true },
      image: { type: String },
    },
    { timestamps: true },
  );

  const User = mongoose.models.User || mongoose.model('User', userSchema);

  let connected = false;
  let lastError;
  for (const mongoUri of mongoUriCandidates) {
    try {
      await mongoose.connect(mongoUri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 20000,
      });
      connected = true;
      break;
    } catch (error) {
      lastError = error;
      try {
        await mongoose.disconnect();
      } catch {}
    }
  }

  if (!connected) {
    throw lastError || new Error('Unable to connect to MongoDB');
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const now = new Date();

  const result = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        email,
        passwordHash,
        authProvider: 'EMAIL',
        role: 'ADMIN',
        verificationStatus: 'VERIFIED',
        name,
        image,
        updatedAt: now,
      },
      $setOnInsert: {
        createdAt: now,
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    },
  );

  await mongoose.disconnect();

  console.log(
    JSON.stringify(
      {
        ok: true,
        user: {
          id: result._id.toString(),
          email: result.email,
          role: result.role,
          verificationStatus: result.verificationStatus,
        },
      },
      null,
      2,
    ),
  );
}

main().catch(async (error) => {
  console.error('Failed to add admin user:', error.message);
  try {
    await mongoose.disconnect();
  } catch {}
  process.exit(1);
});