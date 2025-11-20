import { NextRequest, NextResponse } from 'next/server';
import { uploadToS3 } from '@/lib/s3';

const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(request: NextRequest) {
  try {
    // Extract form data from request
    const formData = await request.formData();
    const file = formData.get('file');

    // Validate file exists
    if (!file) {
      return NextResponse.json(
        { 
          error: 'No file provided',
          code: 'NO_FILE_PROVIDED'
        },
        { status: 400 }
      );
    }

    // Validate file is a File object
    if (!(file instanceof File)) {
      return NextResponse.json(
        { 
          error: 'Invalid file format',
          code: 'INVALID_FILE_FORMAT'
        },
        { status: 400 }
      );
    }

    // Validate file type
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return NextResponse.json(
        { 
          error: 'Only JPEG, PNG, and WebP images are allowed',
          code: 'INVALID_FILE_TYPE'
        },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { 
          error: 'File size must not exceed 5MB',
          code: 'FILE_TOO_LARGE'
        },
        { status: 400 }
      );
    }

    // Upload file to S3
    const uploadedUrl = await uploadToS3(file);

    // Return success response
    return NextResponse.json(
      {
        url: uploadedUrl,
        message: 'File uploaded successfully'
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error')
      },
      { status: 500 }
    );
  }
}