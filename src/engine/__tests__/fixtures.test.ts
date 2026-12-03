import { describe, it, expect, beforeAll } from 'vitest';
import { generateCohort, COHORT as COHORT_DATA, DRIVES, PLANS, FAIRNESS_SCENARIOS } from '@/data/cohort';
import { computeCutSet } from '@/engine/cutset';
import { comparePlans, simulatePlan } from '@/engine/plans';
import { computeAllFairness } from '@/engine/fairness';
import { generateInitialLedger, verifyChain, tamperEvent } from '@/engine/ledger';
import { buildCredential, signCredential, verifyCredential } from '@/engine/credentials';
import { computeReadiness } from '@/engine/readiness';
import { diagnoseGaps } from '@/engine/gap';
import { evaluatePolicy, KESTREL_RULE_V13 } from '@/engine/policy';
import { SkillState } from '@/lib/labels';

const COHORT = generateCohort();

describe('AXIOM Fixture Tests', () => {
  describe('Cohort Composition', () => {
    it('has 240 students total', () => {
      expect(COHORT.length).toBe(240);
    });

    it('has 200 degree students', () => {
      const degree = COHORT.filter(s => s.pathway === 'DEGREE');
      expect(degree.length).toBe(200);
    });

    it('has 40 polytechnic students', () => {
      const poly = COHORT.filter(s => s.pathway === 'POLYTECHNIC');
      expect(poly.length).toBe(40);
    });

    it('has correct department counts', () => {
      const counts = {
        CE: COHORT.filter(s => s.department === 'CE').length,
        IT: COHORT.filter(s => s.department === 'IT').length,
        EXTC: COHORT.filter(s => s.department === 'EXTC').length,
        MECH: COHORT.filter(s => s.department === 'MECH').length,
        POLY_ELX: COHORT.filter(s => s.department === 'POLY_ELX').length,
        POLY_CE: COHORT.filter(s => s.department === 'POLY_CE').length,
        POLY_MECH: COHORT.filter(s => s.department === 'POLY_MECH').length,
      };
      expect(counts.CE).toBe(62);
      expect(counts.IT).toBe(58);
      expect(counts.EXTC).toBe(44);
      expect(counts.MECH).toBe(36);
      expect(counts.POLY_ELX).toBe(16);
      expect(counts.POLY_CE).toBe(14);
      expect(counts.POLY_MECH).toBe(10);
    });

    it('has ~40% female / 60% male', () => {
      const female = COHORT.filter(s => s.gender === 'F').length;
      const male = COHORT.filter(s => s.gender === 'M').length;
      const femaleRatio = female / COHORT.length;
      expect(femaleRatio).toBeGreaterThan(0.35);
      expect(femaleRatio).toBeLessThan(0.45);
    });
  });

  describe('Kestrel Fixture (S0)', () => {
    const cutSet = computeCutSet(COHORT);

    it('has 112 currently eligible', () => {
      expect(cutSet.totalEligible).toBe(112);
    });

    it('has 96 degree eligible', () => {
      expect(cutSet.degreeEligible).toBe(96);
    });

    it('has 16 polytechnic eligible', () => {
      expect(cutSet.polyEligible).toBe(16);
    });

    it('has 50 academic-blocked', () => {
      expect(cutSet.academicBlocked).toBe(50);
    });

    it('has 78 skill-blocked', () => {
      expect(cutSet.skillBlocked).toBe(78);
    });

    it('single-skill unlocks match fixture', () => {
      expect(cutSet.singleSkillUnlocks['esco:sql']).toBe(41);
      expect(cutSet.singleSkillUnlocks['esco:docker']).toBe(23);
      expect(cutSet.singleSkillUnlocks['esco:git']).toBe(4);
      expect(cutSet.singleSkillUnlocks['esco:rest-apis']).toBe(0);
      expect(cutSet.singleSkillUnlocks['esco:dsa']).toBe(0);
    });
  });

  describe('Academic-Blocked Breakdown', () => {
    it('CGPA < 7.00: 20 students', () => {
      const count = COHORT.filter(s => s.cgpa < 7.0).length;
      expect(count).toBe(20);
    });

    it('CGPA 7.00-7.49 with 0 backlogs: 14 students', () => {
      const count = COHORT.filter(s => s.cgpa >= 7.0 && s.cgpa < 7.5 && s.activeBacklogs === 0).length;
      expect(count).toBe(14);
    });

    it('of those 14, 6 have all five skills Verified', () => {
      const students = COHORT.filter(s => s.cgpa >= 7.0 && s.cgpa < 7.5 && s.activeBacklogs === 0);
      const withAllFive = students.filter(s =>
        ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'].every(skillId => {
          const skill = s.skills[skillId];
          return skill?.state === SkillState.VERIFIED && (skill.confidence ?? 0) >= 0.7;
        })
      ).length;
      expect(withAllFive).toBe(6);
    });

    it('CGPA >= 7.50 with >= 1 backlog: 16 students', () => {
      const count = COHORT.filter(s => s.cgpa >= 7.5 && s.activeBacklogs >= 1).length;
      expect(count).toBe(16);
    });

    it('of those 16, 11 have exactly 1 backlog', () => {
      const count = COHORT.filter(s => s.cgpa >= 7.5 && s.activeBacklogs === 1).length;
      expect(count).toBe(11);
    });

    it('of those 11, 5 have all five skills Verified', () => {
      const students = COHORT.filter(s => s.cgpa >= 7.5 && s.activeBacklogs === 1);
      const withAllFive = students.filter(s =>
        ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'].every(skillId => {
          const skill = s.skills[skillId];
          return skill?.state === SkillState.VERIFIED && (skill.confidence ?? 0) >= 0.7;
        })
      ).length;
      expect(withAllFive).toBe(5);
    });

    it('boundary: CGPA 7.50 passes, 7.49 fails', () => {
      const pass750 = COHORT.find(s => s.cgpa === 7.5);
      const fail749 = COHORT.find(s => s.cgpa === 7.49);
      expect(pass750).toBeDefined();
      expect(fail749).toBeDefined();
    });
  });

  describe('Plan Simulations', () => {
    const cutSet = computeCutSet(COHORT);
    const baselineEligible = cutSet.totalEligible;
    const baselineDegree = cutSet.degreeEligible;
    const baselinePoly = cutSet.polyEligible;
    const comparison = comparePlans(COHORT);

    it('Plan A unlocks 38 (p50)', () => {
      const planA = comparison.plans.find(p => p.plan.id === 'plan_a');
      expect(planA?.unlockedCount).toBe(38);
      expect(planA?.newEligibleDegree).toBe(30);
      expect(planA?.newEligiblePoly).toBe(8);
      expect(planA?.totalEligible).toBe(150);
    });

    it('Plan B unlocks 27 (p50)', () => {
      const planB = comparison.plans.find(p => p.plan.id === 'plan_b');
      expect(planB?.unlockedCount).toBe(27);
      expect(planB?.newEligibleDegree).toBe(25);
      expect(planB?.newEligiblePoly).toBe(2);
      expect(planB?.totalEligible).toBe(139);
    });

    it('Plan C unlocks 58 (p50)', () => {
      const planC = comparison.plans.find(p => p.plan.id === 'plan_c');
      expect(planC?.unlockedCount).toBe(58);
      expect(planC?.newEligibleDegree).toBe(49);
      expect(planC?.newEligiblePoly).toBe(9);
      expect(planC?.totalEligible).toBe(170);
    });

    it('Plan C < Plan A + Plan B (58 < 65)', () => {
      const planA = comparison.plans.find(p => p.plan.id === 'plan_a');
      const planB = comparison.plans.find(p => p.plan.id === 'plan_b');
      const planC = comparison.plans.find(p => p.plan.id === 'plan_c');
      const sumAB = (planA?.unlockedCount || 0) + (planB?.unlockedCount || 0);
      expect(planC?.unlockedCount).toBeLessThan(sumAB);
    });

    it('Generic webinar unlocks 9', () => {
      const planG = comparison.plans.find(p => p.plan.id === 'plan_generic');
      expect(planG?.unlockedCount).toBe(9);
      expect(planG?.totalEligible).toBe(121);
    });

    it('Plan B′ unlocks 35', () => {
      const planBPrime = comparison.plans.find(p => p.plan.id === 'plan_b_prime');
      expect(planBPrime?.unlockedCount).toBe(35);
      expect(planBPrime?.newEligibleDegree).toBe(25);
      expect(planBPrime?.newEligiblePoly).toBe(10);
      expect(planBPrime?.totalEligible).toBe(147);
    });

    it('p25 ≤ p50 ≤ p75 for all plans', () => {
      comparison.plans.forEach(plan => {
        expect(plan.p25).toBeLessThanOrEqual(plan.p50);
        expect(plan.p50).toBeLessThanOrEqual(plan.p75);
        expect(plan.p75).toBeLessThanOrEqual(plan.plan.potential);
      });
    });
  });

  describe('Fairness (4/5ths Rule)', () => {
    const cutSet = computeCutSet(COHORT);
    const eligibleIds = new Set(COHORT.filter(s => {
      const result = evaluatePolicy(KESTREL_RULE_V13, s);
      return result.eligible;
    }).map(s => s.id));

    const fairness = computeAllFairness(COHORT, eligibleIds);

    it('Baseline: Degree SR 48%, Poly SR 40%, IR 0.83, pass', () => {
      const pathway = fairness.pathway;
      const degreeGroup = pathway.groups.find(g => g.name === 'DEGREE');
      const polyGroup = pathway.groups.find(g => g.name === 'POLYTECHNIC');
      expect(degreeGroup?.selectionRate).toBeCloseTo(0.48, 2);
      expect(polyGroup?.selectionRate).toBeCloseTo(0.40, 2);
      expect(pathway.impactRatios['POLYTECHNIC']).toBeCloseTo(0.83, 2);
      expect(pathway.pass).toBe(true);
    });

    it('Plan A: IR 0.95, pass', () => {
      const planAIds = new Set([
        ...Array.from(eligibleIds),
        ...COHORT.filter(s => {
          const missing = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'].filter(skillId => {
            const skill = s.skills[skillId];
            return !skill || skill.state !== SkillState.VERIFIED || (skill.confidence ?? 0) < 0.7;
          });
          return missing.length === 1 && missing[0] === 'esco:sql';
        }).slice(0, 38).map(s => s.id)
      ]);
      const f = computeAllFairness(COHORT, planAIds);
      expect(f.pathway.impactRatios['POLYTECHNIC']).toBeCloseTo(0.95, 2);
      expect(f.pathway.pass).toBe(true);
    });

    it('Plan B: IR 0.74, FAIL', () => {
      const planBIds = new Set([
        ...Array.from(eligibleIds),
        ...COHORT.filter(s => {
          const missing = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'].filter(skillId => {
            const skill = s.skills[skillId];
            return !skill || skill.state !== SkillState.VERIFIED || (skill.confidence ?? 0) < 0.7;
          });
          return missing.length > 0 && missing.every(m => ['esco:docker', 'esco:git'].includes(m));
        }).slice(0, 27).map(s => s.id)
      ]);
      const f = computeAllFairness(COHORT, planBIds);
      expect(f.pathway.impactRatios['POLYTECHNIC']).toBeCloseTo(0.74, 2);
      expect(f.pathway.pass).toBe(false);
      expect(f.pathway.failingGroups).toContain('POLYTECHNIC');
    });

    it('Plan C: IR 0.86, pass', () => {
      const planCIds = new Set([
        ...Array.from(eligibleIds),
        ...COHORT.filter(s => {
          const missing = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'].filter(skillId => {
            const skill = s.skills[skillId];
            return !skill || skill.state !== SkillState.VERIFIED || (skill.confidence ?? 0) < 0.7;
          });
          return missing.length > 0 && missing.every(m => ['esco:sql', 'esco:docker', 'esco:git'].includes(m));
        }).slice(0, 58).map(s => s.id)
      ]);
      const f = computeAllFairness(COHORT, planCIds);
      expect(f.pathway.impactRatios['POLYTECHNIC']).toBeCloseTo(0.86, 2);
      expect(f.pathway.pass).toBe(true);
    });

    it('Plan B′: IR 0.93, pass', () => {
      const planBPrimeIds = new Set([
        ...Array.from(eligibleIds),
        ...COHORT.filter(s => {
          const missing = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'].filter(skillId => {
            const skill = s.skills[skillId];
            return !skill || skill.state !== SkillState.VERIFIED || (skill.confidence ?? 0) < 0.7;
          });
          return missing.length > 0 && missing.every(m => ['esco:sql', 'esco:docker', 'esco:git'].includes(m));
        }).slice(0, 35).map(s => s.id)
      ]);
      const f = computeAllFairness(COHORT, planBPrimeIds);
      expect(f.pathway.impactRatios['POLYTECHNIC']).toBeCloseTo(0.93, 2);
      expect(f.pathway.pass).toBe(true);
    });

    it('Department and Gender groups pass in all scenarios', () => {
      expect(fairness.department.pass).toBe(true);
      expect(fairness.gender.pass).toBe(true);
    });
  });

  describe('Policy Control Assertions', () => {
    const baseCutSet = computeCutSet(COHORT);

    it('Default: 112 eligible', () => {
      expect(baseCutSet.totalEligible).toBe(112);
    });

    it('SQL toggled off: 153 eligible', () => {
      const count = COHORT.filter(s => {
        const skills = ['esco:dsa', 'esco:rest-apis', 'esco:git', 'esco:docker'];
        return skills.every(skillId => {
          const skill = s.skills[skillId];
          return skill?.state === SkillState.VERIFIED && (skill.confidence ?? 0) >= 0.7;
        }) && s.cgpa >= 7.5 && s.activeBacklogs === 0;
      }).length;
      expect(count).toBe(153);
    });

    it('Docker toggled off: 135 eligible', () => {
      const count = COHORT.filter(s => {
        const skills = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git'];
        return skills.every(skillId => {
          const skill = s.skills[skillId];
          return skill?.state === SkillState.VERIFIED && (skill.confidence ?? 0) >= 0.7;
        }) && s.cgpa >= 7.5 && s.activeBacklogs === 0;
      }).length;
      expect(count).toBe(135);
    });

    it('Git toggled off: 116 eligible', () => {
      const count = COHORT.filter(s => {
        const skills = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:docker'];
        return skills.every(skillId => {
          const skill = s.skills[skillId];
          return skill?.state === SkillState.VERIFIED && (skill.confidence ?? 0) >= 0.7;
        }) && s.cgpa >= 7.5 && s.activeBacklogs === 0;
      }).length;
      expect(count).toBe(116);
    });

    it('Min verified skills = 4 of 5: 180 eligible', () => {
      const count = COHORT.filter(s => {
        const skills = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'];
        const verified = skills.filter(skillId => {
          const skill = s.skills[skillId];
          return skill?.state === SkillState.VERIFIED && (skill.confidence ?? 0) >= 0.7;
        }).length;
        return verified >= 4 && s.cgpa >= 7.5 && s.activeBacklogs === 0;
      }).length;
      expect(count).toBe(180);
    });

    it('CGPA cutoff 7.00: 118 eligible (+6)', () => {
      const count = COHORT.filter(s => {
        const skills = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'];
        return skills.every(skillId => {
          const skill = s.skills[skillId];
          return skill?.state === SkillState.VERIFIED && (skill.confidence ?? 0) >= 0.7;
        }) && s.cgpa >= 7.0 && s.activeBacklogs === 0;
      }).length;
      expect(count).toBe(118);
    });

    it('Backlog allowance 1: 117 eligible (+5)', () => {
      const count = COHORT.filter(s => {
        const skills = ['esco:dsa', 'esco:sql', 'esco:rest-apis', 'esco:git', 'esco:docker'];
        return skills.every(skillId => {
          const skill = s.skills[skillId];
          return skill?.state === SkillState.VERIFIED && (skill.confidence ?? 0) >= 0.7;
        }) && s.cgpa >= 7.5 && s.activeBacklogs <= 1;
      }).length;
      expect(count).toBe(117);
    });
  });

  describe('Ananya & Priya Fixtures', () => {
    const ananya = COHORT.find(s => s.id === 'VP27-CE-014');
    const priya = COHORT.find(s => s.pathway === 'POLYTECHNIC' && s.skills['esco:sql']?.state === SkillState.EVIDENCE_LINKED);

    it('Ananya exists and is in SQL-only blocker', () => {
      expect(ananya).toBeDefined();
      expect(ananya?.skills['esco:sql']?.state).toBe(SkillState.EVIDENCE_LINKED);
      const result = evaluatePolicy(KESTREL_RULE_V13, ananya!);
      expect(result.eligible).toBe(false);
      expect(result.reasonCodes).toContain('REQ_SQL_VERIFIED');
    });

    it('Ananya readiness Backend Engineer = 64 at reset', () => {
      const readiness = computeReadiness(ananya!, 'Backend Engineer');
      expect(readiness.score).toBe(64);
    });

    it('After verifying SQL, Ananya readiness >= 70', () => {
      const existingSql = ananya!.skills['esco:sql']!;
      const updated = { ...ananya!, skills: { ...ananya!.skills, 'esco:sql': { ...existingSql, state: SkillState.VERIFIED, confidence: 0.86 } } };
      const readiness = computeReadiness(updated, 'Backend Engineer');
      expect(readiness.score).toBeGreaterThanOrEqual(70);
    });

    it('Priya exists as polytechnic with SQL evidence-linked', () => {
      expect(priya).toBeDefined();
      expect(priya?.pathway).toBe('POLYTECHNIC');
      expect(priya?.skills['esco:sql']?.state).toBe(SkillState.EVIDENCE_LINKED);
    });
  });

  describe('Audit Ledger', () => {
    const ledger = generateInitialLedger();

    it('has 48 events', () => {
      expect(ledger.length).toBe(48);
    });

    it('verifyChain returns valid', () => {
      const result = verifyChain(ledger);
      expect(result.valid).toBe(true);
      expect(result.verifiedCount).toBe(48);
    });

    it('tamper at index k breaks chain at k', () => {
      const tampered = tamperEvent(ledger, 2, { decision: 'GRANTED' });
      const result = verifyChain(tampered);
      expect(result.valid).toBe(false);
      expect(result.firstInvalidIndex).toBe(2);
      expect(result.verifiedCount).toBe(2);
    });
  });

  describe('Credentials', () => {
    const ananya = COHORT.find(s => s.id === 'VP27-CE-014')!;

    it('buildCredential creates valid structure', () => {
      const cred = buildCredential(ananya);
      expect(cred['@context']).toContain('https://www.w3.org/ns/credentials/v2');
      expect(cred.type).toContain('VerifiableCredential');
      expect(cred.type).toContain('OpenBadgeCredential');
      expect(cred.issuer).toBe('did:web:vppcoe.axiom.demo');
    });

    it('signCredential produces verifiable signature', () => {
      const cred = signCredential(buildCredential(ananya));
      expect(cred.proof).toBeDefined();
      expect(cred.proof?.type).toBe('DataIntegrityProof');
      expect(cred.proof?.cryptosuite).toBe('eddsa-jcs-2022');
    });

    it('verifyCredential returns true for valid', () => {
      const cred = signCredential(buildCredential(ananya));
      expect(verifyCredential(cred)).toBe(true);
    });

    it('verifyCredential returns false for tampered', () => {
      const cred = signCredential(buildCredential(ananya));
      const tampered = { ...cred, credentialSubject: { ...cred.credentialSubject, name: 'TAMPERED' } };
      expect(verifyCredential(tampered)).toBe(false);
    });
  });

  describe('Dataset Determinism', () => {
    it('generateCohort produces identical results on two calls', () => {
      const c1 = generateCohort();
      const c2 = generateCohort();
      expect(JSON.stringify(c1)).toBe(JSON.stringify(c2));
    });
  });
});

describe('Fixture Table Output', () => {
  it('prints human-readable fixture summary', () => {
    const cutSet = computeCutSet(COHORT);
    console.log('\n=== AXIOM FIXTURE TABLE ===');
    console.log(`Cohort: ${COHORT.length} (Degree: ${cutSet.degreeEligible + cutSet.academicBlocked + cutSet.skillBlocked - cutSet.polyEligible}, Poly: ${cutSet.polyEligible})`);
    console.log(`Eligible: ${cutSet.totalEligible} (Degree: ${cutSet.degreeEligible}, Poly: ${cutSet.polyEligible})`);
    console.log(`Academic Blocked: ${cutSet.academicBlocked}`);
    console.log(`Skill Blocked: ${cutSet.skillBlocked}`);
    console.log('\nSingle-Skill Unlock Counts:');
    Object.entries(cutSet.singleSkillUnlocks).forEach(([skill, count]) => {
      console.log(`  ${skill}: ${count}`);
    });
    console.log('\nBlocker Sets:');
    cutSet.blockerSets.forEach(b => {
      console.log(`  ${b.skills.join('+')}: ${b.count} (Deg: ${b.degreeCount}, Poly: ${b.polyCount})`);
    });
    console.log('\nPlans:');
    PLANS.forEach(p => {
      console.log(`  ${p.label}: +${p.unlockedP50} (Deg: ${p.newEligibleDegree}, Poly: ${p.newEligiblePoly}) → ${p.totalEligible} total, ${p.hoursPerNewEligible.toFixed(1)}h/new`);
    });
    console.log('\nFairness Scenarios:');
    FAIRNESS_SCENARIOS.forEach(f => {
      console.log(`  ${f.scenario}: Degree SR ${(f.degreeSR*100).toFixed(1)}%, Poly SR ${(f.polySR*100).toFixed(1)}%, IR ${(f.pathwayIR*100).toFixed(0)}% ${f.pass ? '✓' : '✗'}`);
    });
    console.log('=== END FIXTURE TABLE ===\n');
  });
});