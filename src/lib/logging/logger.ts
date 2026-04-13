// CHG-0003: Structured logger factory
import pino from 'pino';

const level = process.env.LOG_LEVEL ?? (process.env.NODE_ENV === 'production' ? 'info' : 'debug');

const redactPaths: string[] = [
  'req.headers.authorization',
  'password',
  '*.token',
  'externalData.patientId',
  'externalData.mrn',
  'metadata.templateText',
];

export const logger = pino({
  level,
  transport:
    process.env.NODE_ENV === 'production'
      ? undefined
      : {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
          },
        },
  redact: {
    paths: redactPaths,
    remove: true,
  },
});

export const sensitivePaths = redactPaths;
