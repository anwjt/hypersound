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

    const { tag, path, tags, paths } = body as {
      tag?: string | null;
      path?: string | null;
      tags?: string[] | null;
      paths?: string[] | null;
    };

    const tagSet = new Set<string>();
    const pathSet = new Set<string>();

    if (tag && typeof tag === 'string') tagSet.add(tag);
    if (Array.isArray(tags)) {
      tags.forEach((t) => {
        if (typeof t === 'string') tagSet.add(t);
      });
    }

    if (path && typeof path === 'string') pathSet.add(path);
    if (Array.isArray(paths)) {
      paths.forEach((p) => {
        if (typeof p === 'string') pathSet.add(p);
      });
    }

    const revalidatedTags: string[] = [];
    const revalidatedPaths: string[] = [];

    for (const t of tagSet) {
      if (/^[a-zA-Z0-9_-]{1,64}$/.test(t)) {
        (revalidateTag as any)(t, 'max');
        revalidatedTags.push(t);
      }
    }

    for (const p of pathSet) {
      if (p.startsWith('/') && p.length <= 200) {
        (revalidatePath as any)(p);
        revalidatedPaths.push(p);
      }
    }

    if (revalidatedTags.length === 0 && revalidatedPaths.length === 0) {
      return NextResponse.json({ message: 'Valid tag or path parameter is required' }, { status: 400 });
    }

    return NextResponse.json({
      revalidated: true,
      tags: revalidatedTags,
      paths: revalidatedPaths,
      now: Date.now(),
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Error revalidating' }, { status: 500 });
  }
}
