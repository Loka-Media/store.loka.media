import { NextRequest, NextResponse } from 'next/server';
import { getDbPool } from '@/lib/db';

async function ensureTable() {
  const pool = getDbPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shop_customisations (
      creator_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      username VARCHAR(255) NOT NULL,
      bio TEXT DEFAULT '',
      accent_color VARCHAR(32) DEFAULT '#e5c158',
      banner_url TEXT DEFAULT '',
      mobile_banner_url TEXT DEFAULT '',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await pool.query(`ALTER TABLE shop_customisations ADD COLUMN IF NOT EXISTS mobile_banner_url TEXT DEFAULT ''`);
  await pool.query(`ALTER TABLE shop_customisations DROP CONSTRAINT IF EXISTS shop_customisations_pkey`);
  await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS shop_customisations_username_uidx ON shop_customisations (LOWER(username))`);
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const creatorId = searchParams.get('creatorId');
    const username = searchParams.get('username');

    if (!creatorId && !username) {
      return NextResponse.json({ success: false, message: 'creatorId or username is required' }, { status: 400 });
    }

    await ensureTable();
    const pool = getDbPool();

    const result = creatorId
      ? await pool.query(
          `SELECT creator_id, username, bio, accent_color, banner_url, mobile_banner_url, updated_at FROM shop_customisations WHERE creator_id = $1 LIMIT 1`,
          [parseInt(creatorId, 10)]
        )
      : await pool.query(
          `SELECT creator_id, username, bio, accent_color, banner_url, mobile_banner_url, updated_at FROM shop_customisations WHERE LOWER(username) = LOWER($1) LIMIT 1`,
          [username]
        );

    return NextResponse.json({
      success: true,
      data: result.rows[0] || null,
    });
  } catch (error: any) {
    console.error('[ShopCustomisation GET]', error);
    return NextResponse.json({ success: false, message: 'Failed to load shop customisation' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { creatorId, username, bio = '', accentColor = '#e5c158', bannerUrl = '', mobileBannerUrl = '' } = body;

    if (!creatorId || !username) {
      return NextResponse.json({ success: false, message: 'creatorId and username are required' }, { status: 400 });
    }

    await ensureTable();
    const pool = getDbPool();

    const existing = await pool.query(
      `SELECT creator_id FROM shop_customisations WHERE LOWER(username) = LOWER($1) LIMIT 1`,
      [String(username)]
    );

    const result = existing.rows.length > 0
      ? await pool.query(
          `UPDATE shop_customisations
           SET bio = $1, accent_color = $2, banner_url = $3, mobile_banner_url = $4, updated_at = NOW()
           WHERE LOWER(username) = LOWER($5)
           RETURNING creator_id, username, bio, accent_color, banner_url, mobile_banner_url, updated_at`,
          [String(bio), String(accentColor), String(bannerUrl), String(mobileBannerUrl), String(username)]
        )
      : await pool.query(
          `INSERT INTO shop_customisations (creator_id, username, bio, accent_color, banner_url, mobile_banner_url, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, NOW())
           RETURNING creator_id, username, bio, accent_color, banner_url, mobile_banner_url, updated_at`,
          [parseInt(String(creatorId), 10), String(username), String(bio), String(accentColor), String(bannerUrl), String(mobileBannerUrl)]
        );

    return NextResponse.json({
      success: true,
      data: result.rows[0],
      message: 'Shop customisation saved successfully',
    });
  } catch (error: any) {
    console.error('[ShopCustomisation POST]', error);
    return NextResponse.json({ success: false, message: 'Failed to save shop customisation' }, { status: 500 });
  }
}
