import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { put } from '@vercel/blob';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || !['ADMIN', 'ALMACEN'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // FIX: Removed await req.json() which caused the multipart form data processing to fail
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const data = await req.formData();
    const file: File | null = data.get('file') as unknown as File;

    if (!file) {
      return NextResponse.json({ error: 'No files received.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create a unique filename with original extension
    const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/\s+/g, '-');
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `${Date.now()}-${baseName}.${extension}`;
    
    // FOLDER: slider images in Img_Slider, products in Img_Products
    const folderName = type === 'slider' ? 'Img_Slider' : 'Img_Products';
    const blobPath = `${folderName}/${filename}`;

    // Upload to Vercel Blob
    const blob = await put(blobPath, buffer, {
      access: 'public',
      contentType: file.type || 'image/jpeg'
    });

    console.log(`Saved to Vercel Blob at ${blob.url}`);

    return NextResponse.json({ 
      success: true, 
      url: blob.url 
    });

  } catch (error: any) {
    console.error('Error uploading file:', error);
    return NextResponse.json({ error: error.message || 'Error interno de Vercel al subir' }, { status: 500 });
  }
}
