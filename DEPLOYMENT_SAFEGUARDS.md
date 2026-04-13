# Deployment Safeguards

This document outlines the safeguards implemented to prevent deployment issues.

## Pre-Deployment Validations (deploy.ps1)

The deployment script now includes multiple validation steps before building:

### 1. Prisma Schema Validation
- **Command**: `npx prisma validate`
- **Purpose**: Catches schema errors like:
  - Missing `@map("_id")` annotations for MongoDB IDs
  - Incorrect enum references (e.g., `Urgency` vs `CaseUrgency`)
  - Type mismatches
- **Failure Action**: Deployment stops immediately

### 2. Unsafe String Operation Detection
- **Pattern Checked**: `\.(replace|replaceAll)\(` without optional chaining
- **Purpose**: Prevents runtime null reference errors like:
  ```typescript
  // BAD - causes runtime error if scenario is undefined
  scenario.replace(/_/g, ' ')
  
  // GOOD - safe with optional chaining
  scenario?.replace(/_/g, ' ') ?? 'Unknown'
  ```
- **Files Scanned**: All `.tsx` files in `src/`
- **Failure Action**: Deployment stops with specific file locations

### 3. useSearchParams Suspense Check
- **Pattern Checked**: Files using `useSearchParams` hook
- **Purpose**: Ensures all components using `useSearchParams` are either:
  - Wrapped in a `<Suspense>` boundary
  - Marked with `'use client'` directive
- **Why**: Next.js 15 requires Suspense boundaries for client-side hooks in SSR
- **Failure Action**: Deployment stops with list of problematic files

### 4. TypeScript Strict Check
- **Command**: `npx tsc --noEmit --strict`
- **Purpose**: Catches type errors before production build:
  - Non-existent field access (e.g., `createdAt` on Case model)
  - Type mismatches in API calls
  - Undefined value handling
- **Failure Action**: Deployment stops with type error details

### 5. Production Build Test
- **Command**: `npm run build`
- **Enhanced Error Detection**: Now catches:
  - `Failed to compile` errors
  - `prerender-error` (Next.js SSR failures)
  - `missing-suspense-with-csr-bailout` (useSearchParams without Suspense)
- **Output**: Logged to `build.log`
- **Failure Action**: Deployment stops

## Post-Deployment Smoke Tests (deploy.ps1)

After deployment, the script automatically runs smoke tests:

### 1. Health Check
- **Endpoint**: `/api/health`
- **Expected**: `{"status":"ok",...}`

### 2. JavaScript Error Detection
- **Log Scan**: Checks last 30 seconds of application logs
- **Patterns**: `TypeError`, `Cannot read properties`, `undefined`
- **Purpose**: Catches runtime null reference errors immediately
- **Failure Action**: Deployment marked as failed, error details shown

### 3. Page Accessibility Test
- **Pages Tested**: `/`, `/cases`, `/workflows`
- **Expected**: HTTP 200 status
- **Purpose**: Ensures main application routes are working
- **Failure Action**: Deployment marked as failed

## ESLint Configuration (.eslintrc.json)

Added stricter ESLint rules for development-time catching:

```json
{
  "@typescript-eslint/no-unsafe-call": "warn",
  "@typescript-eslint/no-unsafe-member-access": "warn",
  "@typescript-eslint/strict-boolean-expressions": "warn",
  "@typescript-eslint/no-explicit-any": "error",
  "@typescript-eslint/no-unnecessary-condition": "warn"
}
```

## Common Issues Prevention

### Issue 1: Null Reference on .replace()
**Prevention**:
- ESLint warns on unsafe member access
- Deployment script scans for unsafe patterns
- TypeScript strict mode catches undefined values

**Fix Pattern**:
```typescript
// Before (unsafe)
value.replace(/_/g, ' ')

// After (safe)
value?.replace(/_/g, ' ') ?? 'default'
```

### Issue 2: useSearchParams Without Suspense
**Prevention**:
- Deployment script checks all files using this hook
- ESLint with Next.js rules catches missing Suspense
- Build test catches prerender errors

**Fix Pattern**:
```typescript
// Wrap component in Suspense boundary
<Suspense fallback={<Loading />}>
  <ComponentUsingSearchParams />
</Suspense>
```

### Issue 3: Prisma Schema Mismatches
**Prevention**:
- Prisma validation runs before any build
- TypeScript strict check catches type mismatches

**Common Fixes**:
```prisma
// MongoDB ID must have @map("_id")
id String @id @default(cuid()) @map("_id")

// Use correct enum names
urgency CaseUrgency @default(ROUTINE)
```

### Issue 4: Querying Non-Existent Fields
**Prevention**:
- TypeScript strict mode catches this at compile time
- Prisma client types reflect actual schema

**Fix**:
```typescript
// Remove fields that don't exist in schema
orderBy: { id: 'desc' }  // Instead of createdAt
```

## Running Checks Manually

### Prisma Validation
```powershell
npx prisma validate
```

### TypeScript Strict Check
```powershell
npx tsc --noEmit --strict
```

### Production Build Test
```powershell
npm run build
```

### ESLint Check
```powershell
npx eslint src/ --ext .tsx,.ts
```

## Deployment Checklist

Before running `deploy.ps1`, ensure:

- [ ] All TypeScript errors resolved (`npx tsc --noEmit --strict`)
- [ ] Prisma schema validates (`npx prisma validate`)
- [ ] ESLint passes (`npx eslint src/ --ext .tsx,.ts`)
- [ ] Local production build succeeds (`npm run build`)
- [ ] Database backup created (if data needs preservation)

## Emergency Rollback

If deployment fails post-deployment checks:

```powershell
# View logs
ssh guido@192.168.1.152 'cd /opt/coagulation-buddy && docker compose logs app'

# Restart with previous image
ssh guido@192.168.1.152 'cd /opt/coagulation-buddy && docker compose pull app && docker compose up -d app'

# Restore database if needed
.\db-manage.ps1 -Action restore -BackupFile <backup-file>
```
