import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import mimetypes from 'mime-types';

/**
 * Artifact Streaming API
 * 
 * Safely streams Diagnostic Proof (Videos, Screenshots, Traces) 
 * from the filesystem clusters. Supports Range requests for video seeking.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: filePathArray } = await params;
  const relativePath = filePathArray.join('/');
  
  // Security Sandbox: Restrict access to known artifact directories
  const repoBase = process.env.PLAYWRIGHT_REPO_PATH || path.join(process.cwd(), 'automation-repo');
  const allowedBases = [
    path.join(process.cwd(), 'results'),
    path.join(repoBase, 'generated'),
    path.join(repoBase, 'test-results'),
    path.join(process.cwd(), 'test-results')
  ];

  let fullPath = '';
  let isAllowed = false;

  for (const base of allowedBases) {
    const candidate = path.join(base, relativePath);
    if (candidate.startsWith(base)) {
      if (fs.existsSync(candidate)) {
        fullPath = candidate;
        isAllowed = true;
        break;
      }
    }
  }

  if (!isAllowed || !fullPath) {
    return new NextResponse('Artifact Not Found', { status: 404 });
  }

  const stat = fs.statSync(fullPath);
  const fileSize = stat.size;
  const range = request.headers.get('range');
  const contentType = mimetypes.lookup(fullPath) || 'application/octet-stream';

  // Handle Range Requests for Video Streaming
  if (range) {
    const parts = range.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunksize = (end - start) + 1;
    
    const file = fs.createReadStream(fullPath, { start, end });
    const head = {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunksize.toString(),
      'Content-Type': contentType,
    };

    // @ts-ignore - ReadableStream conversion
    return new NextResponse(file, {
      status: 206,
      headers: head,
    });
  } else {
    const head = {
      'Content-Length': fileSize.toString(),
      'Content-Type': contentType,
    };
    
    const file = fs.createReadStream(fullPath);
    // @ts-ignore - ReadableStream conversion
    return new NextResponse(file, {
      status: 200,
      headers: head,
    });
  }
}
