import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag, revalidatePath } from 'next/cache';
import { verifyAdminRequest } from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  try {
    const expectedSecret = process.env.REVALIDATION_SECRET;
    const { authorized } = await verifyAdminRequest(req, expectedSecret);

    if (!authorized) {
      return NextResponse.json({ message: 'Unauthorized revalidation request' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ message: 'Invalid JSON body' }, { status: 400 });
    }

    const { tag, path } = body as { tag?: string | null; path?: string | null };
    const revalidatedItems: Record<string, string> = {};

    if (tag && typeof tag === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(tag)) {
      (revalidateTag as any)(tag, 'max');
      revalidatedItems.tag = tag;
    }

    if (path && typeof path === 'string' && path.startsWith('/') && path.length <= 200) {
      (revalidatePath as any)(path);
      revalidatedItems.path = path;
    }

    if (!revalidatedItems.tag && !revalidatedItems.path) {
      return NextResponse.json({ message: 'Valid tag or path parameter is required' }, { status: 400 });
    }

    return NextResponse.json({ revalidated: true, ...revalidatedItems, now: Date.now() });
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Error revalidating' }, { status: 500 });
  }
}
