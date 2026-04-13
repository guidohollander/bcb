// CHG-0061: Traceability header added during drift remediation
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { appConfigSchema, defaultAppConfig, type AppConfig } from './types';

const configPath = path.join(process.cwd(), 'docs', 'data', 'app-config.json');

async function ensureConfigDirectory() {
  await fs.mkdir(path.dirname(configPath), { recursive: true });
}

export async function readAppConfig(): Promise<AppConfig> {
  try {
    const file = await fs.readFile(configPath, 'utf8');
    return appConfigSchema.parse(JSON.parse(file));
  } catch {
    await ensureConfigDirectory();
    await fs.writeFile(configPath, JSON.stringify(defaultAppConfig, null, 2), 'utf8');
    return defaultAppConfig;
  }
}

export async function writeAppConfig(config: AppConfig) {
  const parsed = appConfigSchema.parse(config);
  await ensureConfigDirectory();
  await fs.writeFile(configPath, JSON.stringify(parsed, null, 2), 'utf8');
  return parsed;
}
