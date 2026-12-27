import { describe, it, expect } from 'vitest';
import {
  DIAGNOSTIC_RULE_PACKS,
  ALL_DIAGNOSTIC_PACK_IDS,
  getDiagnosticRulePack,
  createRuleRegistryForPacks,
  createDefaultRuleRegistry,
} from '../src/rules/index.js';

describe('Diagnostic Rule Packs catalog', () => {
  it('exposes all 6 canonical rule packs matching the full default registry', () => {
    expect(ALL_DIAGNOSTIC_PACK_IDS).toEqual([
      'frontend',
      'backend',
      'security',
      'caching',
      'env',
      'contract',
    ]);

    const allPackRules = createRuleRegistryForPacks().getAllRules();
    const defaultRules = createDefaultRuleRegistry().getAllRules();
    expect(allPackRules.map((r) => r.id).sort()).toEqual(defaultRules.map((r) => r.id).sort());
  });

  it('builds scoped registries for subsets of packs', () => {
    const securityPack = getDiagnosticRulePack('security');
    expect(securityPack.rules.length).toBe(7);

    const subset = createRuleRegistryForPacks(['frontend', 'caching']);
    expect(subset.getAllRules().length).toBe(
      DIAGNOSTIC_RULE_PACKS.frontend.rules.length + DIAGNOSTIC_RULE_PACKS.caching.rules.length,
    );
  });
});
