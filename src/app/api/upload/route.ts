/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Basic file extension checking
    const validExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp3', '.wav', '.mp4', '.mov'];
    const fileExt = path.extname(file.name).toLowerCase();
    
    if (!validExtensions.includes(fileExt)) {
      return NextResponse.json(
        { error: `Invalid file type. Supported formats: ${validExtensions.join(', ')}` },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Create the public uploads directory if it does not exist
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Generate clean unique filename
    const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const uniqueFileName = `${Date.now()}-${cleanName}`;
    const filePath = path.join(uploadDir, uniqueFileName);

    // Write file
    fs.writeFileSync(filePath, buffer);

    // Return visual URL
    const fileUrl = `/uploads/${uniqueFileName}`;
    return NextResponse.json({ 
      success: true, 
      url: fileUrl,
      name: file.name,
      size: file.size
    });
  } catch (error: any) {
    console.error('File upload api error:', error);
    return NextResponse.json({ error: 'Failed to write uploaded file' }, { status: 500 });
  }
}
export const dynamic = 'force-dynamic';
export const api = {
  bodyParser: false,
};
