import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import { getSession } from '@/lib/session';
import { db } from '@/lib/db';

const MAX_SIZE = 2 * 1024 * 1024; // 2MB

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('avatar') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'File harus berupa gambar' }, { status: 400 });
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: 'Ukuran file maksimal 2MB' },
        { status: 400 },
      );
    }

    // Convert ke buffer dan resize ke 200x200 square
    const buffer = Buffer.from(await file.arrayBuffer());
    const processed = await sharp(buffer)
      .resize(200, 200, { fit: 'cover', position: 'center' })
      .jpeg({ quality: 85 })
      .toBuffer();

    // Simpan sebagai data URI base64 (kompatibel dengan Vercel serverless)
    const base64 = processed.toString('base64');
    const dataUri = `data:image/jpeg;base64,${base64}`;

    // Update database
    await db.user.update({
      where: { id: session.user.id },
      data: { image: dataUri },
    });

    return NextResponse.json({ image: dataUri });
  } catch (error) {
    console.error('[avatar/upload]', error);
    return NextResponse.json(
      { error: 'Gagal upload foto. Coba lagi.' },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await db.user.update({
      where: { id: session.user.id },
      data: { image: null },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[avatar/delete]', error);
    return NextResponse.json(
      { error: 'Gagal hapus foto. Coba lagi.' },
      { status: 500 },
    );
  }
}
