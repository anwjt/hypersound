import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag, revalidatePath } from 'next/cache';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const tag = url.searchParams.get('tag');
  const path = url.searchParams.get('path');
  const secret = url.searchParams.get('secret');

  return handleRevalidate({ tag, path, secret });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    return handleRevalidate(body);
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Invalid JSON body' }, { status: 400 });
  }
}

async function handleRevalidate({ tag, path, secret }: { tag?: string | null; path?: string | null; secret?: string | null }) {
  try {
    const expectedSecret = process.env.REVALIDATION_SECRET || 'hyper-revalidate-token-2026';
    
    // Allow internal/public tags ('artists', 'settings', 'labels', 'releases') without secret to support CMS client revalidations
    const publicTags = ['artists', 'settings', 'labels', 'releases'];
    const isPublicTag = tag && publicTags.includes(tag);

    if (!isPublicTag && secret !== expectedSecret && process.env.NODE_ENV === 'production') {
      return NextResponse.json({ message: 'Invalid revalidation secret' }, { status: 401 });
    }

    const revalidatedItems: any = {};

    if (tag) {
      (revalidateTag as any)(tag);
      revalidatedItems.tag = tag;
    }

    if (path) {
      (revalidatePath as any)(path);
      revalidatedItems.path = path;
    }

    if (!tag && !path) {
      return NextResponse.json({ message: 'Tag or path parameter is required' }, { status: 400 });
    }

    return NextResponse.json({ revalidated: true, ...revalidatedItems, now: Date.now() });
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Error revalidating' }, { status: 500 });
  }
}
