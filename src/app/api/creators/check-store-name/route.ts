import { NextRequest, NextResponse } from 'next/server';
import { queryDb } from '@/lib/db';

const RESERVED_NAMES = new Set([
  'admin',
  'administrator',
  'api',
  'dashboard',
  'auth',
  'login',
  'signup',
  'register',
  'shop',
  'products',
  'product',
  'cart',
  'checkout',
  'profile',
  'settings',
  'help',
  'about',
  'contact',
  'terms',
  'privacy',
  'creator',
  'creators',
  'user',
  'users',
  'catalog',
  'canvas',
  'orders',
  'earnings',
  'files',
  'support',
  'loka',
  'lokacustoms',
  'official',
  'null',
  'undefined',
  'root',
  'system',
]);

function generateCandidateSuggestions(base: string): string[] {
  const clean = base.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 20);
  const list: string[] = [];

  list.push(`${clean}_store`);
  list.push(`${clean}_official`);
  list.push(`${clean}shop`);
  list.push(`${clean}_brand`);
  list.push(`the_${clean}`);
  list.push(`${clean}customs`);
  list.push(`${clean}_hq`);
  list.push(`${clean}apparel`);
  list.push(`real_${clean}`);

  // If ends in digits, suggest variations with other numbers or base word
  const numMatch = clean.match(/^([a-z_-]+)(\d+)$/);
  if (numMatch) {
    const word = numMatch[1].replace(/_$/, '');
    const num = parseInt(numMatch[2], 10);
    list.push(`${word}_${num + 1}`);
    list.push(`${word}_store`);
    list.push(`${word}_official`);
    list.push(`${word}${num + 1}`);
  } else {
    list.push(`${clean}1`);
    list.push(`${clean}01`);
    list.push(`${clean}_7`);
  }

  // Deduplicate and filter length/reserved
  return Array.from(new Set(list)).filter(
    (c) =>
      c.length >= 3 &&
      c.length <= 30 &&
      /^[a-zA-Z0-9_-]+$/.test(c) &&
      !RESERVED_NAMES.has(c)
  );
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawName = searchParams.get('name') || '';
    const cleanName = rawName.trim().toLowerCase();

    if (!cleanName) {
      return NextResponse.json(
        { available: false, error: 'Please enter a store name.' },
        { status: 400 }
      );
    }

    if (cleanName.length < 3) {
      return NextResponse.json({
        available: false,
        error: 'Store name must be at least 3 characters.',
      });
    }

    if (cleanName.length > 30) {
      return NextResponse.json({
        available: false,
        error: 'Store name cannot exceed 30 characters.',
      });
    }

    // Only alphanumeric, hyphens, and underscores allowed
    const validPattern = /^[a-zA-Z0-9_-]+$/;
    if (!validPattern.test(cleanName)) {
      return NextResponse.json({
        available: false,
        error: 'Only letters, numbers, hyphens, and underscores are allowed.',
      });
    }

    if (RESERVED_NAMES.has(cleanName)) {
      return NextResponse.json({
        available: false,
        error: 'This name is reserved. Please choose another.',
      });
    }

    // Check if username exists in PostgreSQL users table
    const userRows = await queryDb<any>(
      `SELECT id, username FROM users WHERE LOWER(username) = $1 LIMIT 1`,
      [cleanName]
    );

    let isTaken = Boolean(userRows && userRows.length > 0);

    // Optional check in creator_requests
    if (!isTaken) {
      try {
        const crRows = await queryDb<any>(
          `SELECT id FROM creator_requests WHERE LOWER(store_name) = $1 OR LOWER(username) = $1 LIMIT 1`,
          [cleanName]
        );
        if (crRows && crRows.length > 0) {
          isTaken = true;
        }
      } catch {
        // creator_requests table/column may not exist, safe to ignore
      }
    }

    if (isTaken) {
      // Generate smart unused alternatives
      const candidateList = generateCandidateSuggestions(cleanName);
      let suggestions: string[] = [];

      try {
        const takenRows = await queryDb<any>(
          `SELECT LOWER(username) as username FROM users WHERE LOWER(username) = ANY($1::text[])`,
          [candidateList]
        );
        const takenSet = new Set(
          (takenRows || []).map((r: any) => String(r.username).toLowerCase())
        );

        suggestions = candidateList.filter((cand) => !takenSet.has(cand)).slice(0, 4);
      } catch (err) {
        // Fallback suggestions if batch query fails
        suggestions = candidateList.slice(0, 3);
      }

      return NextResponse.json({
        available: false,
        error: `"${cleanName}" is already taken. Please try another name.`,
        suggestions,
      });
    }

    return NextResponse.json({
      available: true,
      name: cleanName,
      fullUrl: `lokacustoms.shop/${cleanName}`,
      message: `lokacustoms.shop/${cleanName} is available!`,
    });
  } catch (error: any) {
    console.error('[Check Store Name Error]:', error);
    return NextResponse.json(
      {
        available: false,
        error: 'Unable to check availability at the moment. Please try again.',
      },
      { status: 500 }
    );
  }
}
