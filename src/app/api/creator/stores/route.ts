import { NextRequest, NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';

async function ensureTable() {
  const pool = getDbPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS creator_stores (
      id SERIAL PRIMARY KEY,
      creator_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      shop_slug VARCHAR(255) NOT NULL UNIQUE,
      shop_name VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const creatorId = searchParams.get('creatorId');

    if (!creatorId) {
      return NextResponse.json({ success: false, message: 'creatorId is required' }, { status: 400 });
    }

    await ensureTable();
    const pool = getDbPool();

    const result = await pool.query(
      `SELECT id, creator_id, shop_slug, shop_name, created_at
       FROM creator_stores
       WHERE creator_id = $1
       ORDER BY created_at ASC`,
      [parseInt(creatorId, 10)]
    );

    return NextResponse.json({
      success: true,
      stores: result.rows,
    });
  } catch (error: any) {
    console.error('[CreatorStores GET]', error);
    return NextResponse.json({ success: false, message: 'Failed to load stores' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { creatorId, shopSlug, shopName } = body;

    if (!creatorId || !shopSlug) {
      return NextResponse.json({ success: false, message: 'creatorId and shopSlug are required' }, { status: 400 });
    }

    const cleanSlug = String(shopSlug).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (cleanSlug.length < 3) {
      return NextResponse.json({ success: false, message: 'Shop name must be at least 3 characters' }, { status: 400 });
    }

    await ensureTable();
    const pool = getDbPool();

    // Check if slug is already taken in users or creator_stores
    const existingUser = await pool.query(
      `SELECT id FROM users WHERE LOWER(username) = LOWER($1) LIMIT 1`,
      [cleanSlug]
    );
    if (existingUser.rows.length > 0) {
      return NextResponse.json({ success: false, message: 'This shop name is already taken' }, { status: 409 });
    }

    const existingStore = await pool.query(
      `SELECT id FROM creator_stores WHERE LOWER(shop_slug) = LOWER($1) LIMIT 1`,
      [cleanSlug]
    );
    if (existingStore.rows.length > 0) {
      return NextResponse.json({ success: false, message: 'This shop name is already taken' }, { status: 409 });
    }

    const result = await pool.query(
      `INSERT INTO creator_stores (creator_id, shop_slug, shop_name)
       VALUES ($1, $2, $3)
       RETURNING id, creator_id, shop_slug, shop_name, created_at`,
      [parseInt(String(creatorId), 10), cleanSlug, String(shopName || cleanSlug).trim()]
    );

    return NextResponse.json({
      success: true,
      store: result.rows[0],
      message: 'Additional store created successfully!',
    });
  } catch (error: any) {
    console.error('[CreatorStores POST]', error);
    return NextResponse.json({ success: false, message: 'Failed to create store' }, { status: 500 });
  }
}
