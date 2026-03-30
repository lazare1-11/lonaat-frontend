import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'frontend alive',
    timestamp: new Date().toISOString(),
    port: 3000,
  });
}
