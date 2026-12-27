import { RuleRegistry } from '../engine/registry.js';
import type { DiagnosticRule } from '../types/index.js';
import { apiUrlConstructionRule } from './frontend/api-url-construction.js';
import { silentErrorSwallowingRule } from './frontend/silent-error-swallowing.js';
import { missingRequestHeadersRule } from './frontend/missing-request-headers.js';
import { missingAbortSignalRule } from './frontend/missing-abort-signal.js';
import { corsMisconfigurationRule } from './backend/cors-misconfiguration.js';
import { errorStatusCodesRule } from './backend/error-status-codes.js';
import { routeTrailingSlashRule } from './backend/route-trailing-slash.js';
import { healthcheckEndpointRule } from './backend/healthcheck-endpoint.js';
import { csrfProtectionRule } from './security/csrf-protection.js';
import { sensitiveStorageRule } from './security/sensitive-storage.js';
import { SqlInjectionRule } from './security/sql-injection.js';
import { MissingSecurityHeadersRule } from './security/missing-security-headers.js';
import { RateLimitingRule } from './security/rate-limiting.js';
import { OpenRedirectRule } from './security/open-redirect.js';
import { StackTraceLeakageRule } from './security/stack-trace-leakage.js';
import { cacheControlMutationsRule } from './caching/cache-control-mutations.js';
import { exposedClientSecretsRule } from './env/exposed-client-secrets.js';
import { urlMismatchRule } from './env/url-mismatch.js';
import { responseFieldDriftRule } from './contract/response-field-drift.js';

export type DiagnosticPackId =
  | 'frontend'
  | 'backend'
  | 'security'
  | 'caching'
  | 'env'
  | 'contract';

export interface DiagnosticRulePack {
  id: DiagnosticPackId;
  name: string;
  description: string;
  rules: readonly DiagnosticRule[];
}

export const DIAGNOSTIC_RULE_PACKS: Record<DiagnosticPackId, DiagnosticRulePack> = {
  frontend: {
    id: 'frontend',
    name: 'Frontend API Client Hygiene',
    description: 'Detects duplicate API slashes, silent error swallowing, missing JSON headers, and missing AbortController signals.',
    rules: [
      apiUrlConstructionRule,
      silentErrorSwallowingRule,
      missingRequestHeadersRule,
      missingAbortSignalRule,
    ],
  },
  backend: {
    id: 'backend',
    name: 'Backend API & Health Conventions',
    description: 'Detects permissive CORS, HTTP 200 errors, trailing-slash drift, and missing /health endpoints.',
    rules: [
      corsMisconfigurationRule,
      errorStatusCodesRule,
      routeTrailingSlashRule,
      healthcheckEndpointRule,
    ],
  },
  security: {
    id: 'security',
    name: 'Full-Stack Integration Security',
    description: 'Detects CSRF gaps, Web Storage secrets, SQL injection, missing security headers, rate-limit gaps, open redirects, and stack trace leaks.',
    rules: [
      csrfProtectionRule,
      sensitiveStorageRule,
      SqlInjectionRule,
      MissingSecurityHeadersRule,
      RateLimitingRule,
      OpenRedirectRule,
      StackTraceLeakageRule,
    ],
  },
  caching: {
    id: 'caching',
    name: 'Mutation Cache-Control Safety',
    description: 'Detects cacheable Cache-Control headers on state-changing HTTP routes.',
    rules: [cacheControlMutationsRule],
  },
  env: {
    id: 'env',
    name: 'Client/Server Environment Boundaries',
    description: 'Detects client-exposed server secrets and frontend/backend API URL mismatches.',
    rules: [exposedClientSecretsRule, urlMismatchRule],
  },
  contract: {
    id: 'contract',
    name: 'API Response Contract Drift',
    description: 'Detects mismatched response fields between backend handlers and frontend consumers.',
    rules: [responseFieldDriftRule],
  },
};

export const ALL_DIAGNOSTIC_PACK_IDS: readonly DiagnosticPackId[] = Object.keys(
  DIAGNOSTIC_RULE_PACKS,
) as DiagnosticPackId[];

export function getDiagnosticRulePack(packId: DiagnosticPackId): DiagnosticRulePack {
  return DIAGNOSTIC_RULE_PACKS[packId];
}

export function createRuleRegistryForPacks(packs?: readonly DiagnosticPackId[]): RuleRegistry {
  const registry = new RuleRegistry();
  const targetPacks = packs && packs.length > 0 ? packs : ALL_DIAGNOSTIC_PACK_IDS;
  for (const packId of targetPacks) {
    const pack = DIAGNOSTIC_RULE_PACKS[packId];
    for (const rule of pack.rules) {
      registry.register(rule);
    }
  }
  return registry;
}
