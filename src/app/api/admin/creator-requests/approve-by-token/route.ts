import { NextRequest, NextResponse } from 'next/server';
import { queryDb } from '@/lib/db';
import { sendResendEmail } from '@/lib/email';

function renderHtmlPage(title: string, message: string, isSuccess: boolean) {
  const accent = isSuccess ? '#22c55e' : '#f59e0b';
  return new NextResponse(
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} - Loka</title>
</head>
<body style="margin:0;padding:24px;background:#0a0a0a;color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;">
  <div style="max-width:480px;width:100%;background:#141414;border:1px solid #262626;border-radius:16px;padding:36px 28px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.6);">
    <img src="https://lokacustoms.shop/Loka-s-color%20x3%201.png" alt="Loka" style="height:40px;width:auto;margin-bottom:20px;" />
    <h1 style="margin:0 0 12px 0;font-size:22px;color:${accent};">${title}</h1>
    <p style="margin:0 0 24px 0;font-size:14px;color:#cccccc;line-height:1.6;">${message}</p>
    <p style="margin:0;font-size:11px;color:#666666;">© 2027 Loka. All rights reserved.</p>
  </div>
</body>
</html>`,
    {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    }
  );
}

export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token')?.trim();
    if (!token) {
      return renderHtmlPage('Invalid Approval Link', 'No approval token was provided.', false);
    }

    // Ensure table exists
    await queryDb(`
      CREATE TABLE IF NOT EXISTS creator_approval_tokens (
        id SERIAL PRIMARY KEY,
        token VARCHAR(128) UNIQUE NOT NULL,
        user_id INT,
        email VARCHAR(255) NOT NULL,
        used BOOLEAN DEFAULT false,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    const rows = await queryDb<any>(
      `SELECT * FROM creator_approval_tokens WHERE token = $1 LIMIT 1`,
      [token]
    );

    if (!rows || rows.length === 0) {
      return renderHtmlPage('Invalid Approval Link', 'This approval link is invalid or does not exist.', false);
    }

    const record = rows[0];

    if (record.used) {
      return renderHtmlPage(
        'Already Approved',
        `Creator <strong>${record.email}</strong> has already been approved using this link.`,
        true
      );
    }

    if (new Date(record.expires_at) < new Date()) {
      return renderHtmlPage(
        'Link Expired',
        'This approval link has expired. Please approve the creator from the Admin Dashboard.',
        false
      );
    }

    // Mark token as used immediately to prevent duplicate/concurrent clicks
    const updatedToken = await queryDb<any>(
      `UPDATE creator_approval_tokens SET used = true WHERE token = $1 AND used = false RETURNING id`,
      [token]
    );

    if (!updatedToken || updatedToken.length === 0) {
      return renderHtmlPage(
        'Already Approved',
        `Creator <strong>${record.email}</strong> has already been approved.`,
        true
      );
    }

    const creatorEmail = String(record.email).trim().toLowerCase();

    // Update user role & creator_status to approved
    const userRows = await queryDb<any>(
      `UPDATE users
       SET role = 'creator', creator_status = 'approved', updated_at = NOW()
       WHERE LOWER(email) = $1
       RETURNING id, name, username, email`,
      [creatorEmail]
    );

    // Also update creator_requests if a record exists
    try {
      await queryDb(
        `UPDATE creator_requests
         SET status = 'approved', updated_at = NOW()
         WHERE LOWER(email) = $1`,
        [creatorEmail]
      );
    } catch {}

    const creatorName = userRows?.[0]?.name || 'Creator';
    const creatorUsername = userRows?.[0]?.username || '';

    // Send approval confirmation email to the creator
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
    const proto = request.headers.get('x-forwarded-proto') || 'https';
    const appUrl = host ? `${proto}://${host}` : 'https://lokacustoms.shop';

    sendResendEmail({
      to: creatorEmail,
      name: creatorName,
      type: 'approved',
      appUrl,
    }).catch((err) => console.error('[Approve-by-Token Creator Email Error]:', err));

    return renderHtmlPage(
      'Creator Approved! ✅',
      `<strong>${creatorName}</strong>${creatorUsername ? ` (@${creatorUsername})` : ''} (${creatorEmail}) has been officially approved and notified via email.`,
      true
    );
  } catch (error: any) {
    console.error('[Approve By Token Error]:', error);
    return renderHtmlPage(
      'Approval Error',
      'Something went wrong while approving this creator. Please try again or use the Admin Dashboard.',
      false
    );
  }
}
