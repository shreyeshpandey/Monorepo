import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

/**
 * Optical Artifact Gateway: Securely delivers mission screenshots and baselines.
 */
export async function GET(request, { params }) {
  const { path: filePathParts } = params;
  const fileName = filePathParts[filePathParts.length - 1];
  const subDir = filePathParts[0]; // 'baselines' or 'actuals'

  if (!['baselines', 'actuals'].includes(subDir)) {
    return new NextResponse('Invalid visual domain', { status: 400 });
  }

  const fullPath = path.join(process.cwd(), 'data', 'visual', subDir, fileName);

  if (!fs.existsSync(fullPath)) {
    return new NextResponse('Optical artifact not found', { status: 404 });
  }

  const fileBuffer = fs.readFileSync(fullPath);
  const extension = path.extname(fileName).toLowerCase();
  
  const mimeMap = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp'
  };

  return new NextResponse(fileBuffer, {
    headers: {
      'Content-Type': mimeMap[extension] || 'application/octet-stream',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}
