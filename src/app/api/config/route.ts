// CHG-0061: Traceability header added during drift remediation
import { NextRequest } from 'next/server';
import { getRoleFromHeaders, requireRole, canAccessConfig } from '@/lib/auth/roles';
import { readAppConfig, writeAppConfig } from '@/lib/config/store';
import { appConfigSchema } from '@/lib/config/types';
import { createRouteHandler } from '@/lib/http/route-handler';

export const GET = createRouteHandler(async (request: NextRequest) => {
  const role = getRoleFromHeaders(request.headers);
  requireRole(role, canAccessConfig);

  const config = await readAppConfig();
  return { data: config };
});

export const PUT = createRouteHandler(async (request: NextRequest) => {
  const role = getRoleFromHeaders(request.headers);
  requireRole(role, canAccessConfig);

  const body = appConfigSchema.parse(await request.json());
  const saved = await writeAppConfig(body);
  return { data: saved };
});
