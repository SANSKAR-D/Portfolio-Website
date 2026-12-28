import { NextResponse } from 'next/server';
import { promises as dns } from 'dns';
import { Pool } from 'pg';

const SEED_CARD = {
  name: 'Sanskar',
  message: 'Welcome to my portfolio',
  x: 50,
  y: 50,
  rotate: 0,
};

async function getPool() {
  const connectionString = process.env.DB_URL;
  if (!connectionString) {
    throw new Error('DB_URL is not configured');
  }
  if (!globalThis.__punchCardPoolV2) {
    const u = new URL(connectionString);
    const origHost = u.hostname;
    let poolConfig;

    try {
      await dns.lookup(origHost);
      poolConfig = {
        connectionString,
        ssl: origHost === 'localhost' ? false : { rejectUnauthorized: false },
      };
    } catch {
      // Fallback to public DNS when local/ISP DNS fails to resolve Neon CNAMEs
      const resolver = new dns.Resolver();
      resolver.setServers(['8.8.8.8', '1.1.1.1']);
      const ips = await resolver.resolve4(origHost);
      u.hostname = ips[0];
      u.searchParams.delete('sslmode');
      u.searchParams.delete('channel_binding');
      poolConfig = {
        connectionString: u.toString(),
        ssl: { rejectUnauthorized: false, servername: origHost },
      };
    }

    globalThis.__punchCardPoolV2 = new Pool(poolConfig);
  }
  return globalThis.__punchCardPoolV2;
}

async function ensureReady(pool) {
  if (!globalThis.__punchCardTableReady) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS punch_cards (
        id SERIAL PRIMARY KEY,
        name VARCHAR(32) NOT NULL DEFAULT 'Anonymous',
        message VARCHAR(160) NOT NULL,
        x REAL NOT NULL,
        y REAL NOT NULL,
        rotate REAL NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM punch_cards');
    if (rows[0].count === 0) {
      await pool.query(
        'INSERT INTO punch_cards (name, message, x, y, rotate) VALUES ($1, $2, $3, $4, $5)',
        [SEED_CARD.name, SEED_CARD.message, SEED_CARD.x, SEED_CARD.y, SEED_CARD.rotate]
      );
    }
    globalThis.__punchCardTableReady = true;
  }
}

function formatRow(row) {
  return {
    id: String(row.id).padStart(3, '0'),
    name: row.name,
    message: row.message,
    x: Number(row.x),
    y: Number(row.y),
    rotate: Number(row.rotate),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export async function GET() {
  try {
    const pool = await getPool();
    await ensureReady(pool);
    const { rows } = await pool.query(
      'SELECT id, name, message, x, y, rotate, created_at FROM punch_cards ORDER BY id ASC LIMIT 50'
    );
    return NextResponse.json({ cards: rows.map(formatRow) });
  } catch (err) {
    console.error('GET /api/messages error:', err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

const BLOCKED_TERMS = [
  'fuck', 'fck', 'fuk', 'fuq', 'shit', 'sht', 'bitch', 'btch', 'asshole', 'bastard',
  'dick', 'cock', 'pussy', 'cunt', 'whore', 'slut', 'fag', 'faggot', 'retard',
  'nigger', 'nigga', 'chink', 'kike', 'spic', 'tranny', 'rape', 'rapist',
  'kill yourself', 'kys', 'suicide', 'die', 'murder', 'bomb', 'terrorist',
  'nazi', 'hitler', 'porn', 'xxx', 'nude', 'nsfw', 'idiot', 'moron', 'stupid',
  'loser', 'trash', 'pathetic', 'scam', 'spam',
];

function isHarmfulOrSpam(text) {
  if (!text) return false;
  if (/<[^>]*>|https?:\/\/|www\./i.test(text)) return true;

  const normalized = text
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's')
    .replace(/[*_.\-]/g, '')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/(.)\1{2,}/g, '$1$1')
    .replace(/\s+/g, ' ')
    .trim();

  return BLOCKED_TERMS.some((term) => {
    const escaped = term.replace(/\s+/g, '\\s+');
    return new RegExp(`(^|\\s)${escaped}(\\s|$)`, 'i').test(normalized);
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body?.name || 'Anonymous').trim().slice(0, 32) || 'Anonymous';
    const message = String(body?.message || '').trim().slice(0, 160);
    const x = Math.min(86, Math.max(14, Number(body?.x) || 50));
    const y = Math.min(82, Math.max(18, Number(body?.y) || 50));

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    if (isHarmfulOrSpam(name) || isHarmfulOrSpam(message)) {
      return NextResponse.json(
        { error: 'Please keep messages respectful and free of harmful content or links.' },
        { status: 400 }
      );
    }

    const pool = await getPool();
    await ensureReady(pool);

    const rotate = Number(((Math.random() * 6) - 3).toFixed(1));
    const inserted = await pool.query(
      'INSERT INTO punch_cards (name, message, x, y, rotate) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, message, x, y, rotate, created_at',
      [name, message, x, y, rotate]
    );
    const { rows } = await pool.query(
      'SELECT id, name, message, x, y, rotate, created_at FROM punch_cards ORDER BY id ASC LIMIT 50'
    );

    return NextResponse.json(
      { card: formatRow(inserted.rows[0]), cards: rows.map(formatRow) },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/messages error:', err);
    return NextResponse.json({ error: 'Failed to save card' }, { status: 500 });
  }
}
