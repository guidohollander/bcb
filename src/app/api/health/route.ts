// CHG-0003: Health check route handler
import { NextResponse } from 'next/server';

export function GET() {
  return NextResponse.json({ status: 'ok', timestamp: new Date().toISOString() });
}
