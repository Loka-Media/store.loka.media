import { NextResponse } from 'next/server';
import { sendResendEmail } from '@/lib/email';

// Prevent duplicate emails for the same recipient + type within 30 seconds
const recentEmailCache = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { to, name, type } = body;

    if (!to || !type) {
      return NextResponse.json({ error: 'Email (to) and notification type are required' }, { status: 400 });
    }

    if (!['pending_approval', 'approved', 'rejected', 'password_reset', 'email_verification'].includes(type)) {
      return NextResponse.json({ error: 'Invalid notification type' }, { status: 400 });
    }

    const dedupeKey = `${String(to).trim().toLowerCase()}:${type}`;
    const lastSent = recentEmailCache.get(dedupeKey);
    const now = Date.now();
    if (lastSent && now - lastSent < 30_000) {
      return NextResponse.json({ success: true, deduplicated: true });
    }
    recentEmailCache.set(dedupeKey, now);

    const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
    const proto = request.headers.get('x-forwarded-proto') || 'https';
    const origin = request.headers.get('origin') || (host ? `${proto}://${host}` : undefined);
    const appUrl = body.appUrl || origin;

    const result = await sendResendEmail({ to, name, type, appUrl, otp: body.otp });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: result.data });
  } catch (error: any) {
    console.error('[Send Email Route Error]', error);
    return NextResponse.json({ error: error?.message || 'Failed to process email' }, { status: 500 });
  }
}
