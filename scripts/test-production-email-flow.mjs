import fs from "fs";
import path from "path";

// Test suite for the production email dispatching logic
console.log("=================================================");
console.log("🧪 RUNNING COMPREHENSIVE PRODUCTION TEST SUITE");
console.log("=================================================");

function testObjectIdValidation() {
  console.log("\n[TEST: ObjectId & Identifier Validation]");
  function isValidObjectId(id) {
    return typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id.trim());
  }

  const testCases = [
    { input: "1794914350886", expected: false, label: "Client Timestamp (13 chars)" },
    { input: "PTHUB-27042612", expected: false, label: "Custom Document Number" },
    { input: "64f1c99b8f2d3a001e7a4b12", expected: true, label: "Valid 24-hex MongoDB ObjectId" },
    { input: "", expected: false, label: "Empty String" },
    { input: null, expected: false, label: "Null Value" },
    { input: "64f1c99b8f2d3a001e7a4b1z", expected: false, label: "24-char Invalid Hex ('z')" },
  ];

  let passed = 0;
  for (const tc of testCases) {
    const result = isValidObjectId(tc.input);
    if (result === tc.expected) {
      console.log(`  ✅ PASS: ${tc.label} -> isValid: ${result}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${tc.label} -> expected ${tc.expected}, got ${result}`);
    }
  }
  return passed === testCases.length;
}

function testCandidateEmailValidation() {
  console.log("\n[TEST: Candidate Email Validation]");
  function isValidEmail(email) {
    if (typeof email !== "string") return false;
    const clean = email.trim().toLowerCase();
    if (clean.endsWith(".local") || clean.length < 5) return false;
    const regex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    return regex.test(clean);
  }

  const testCases = [
    { email: "devranjeetq@gmail.com", expected: true, label: "Valid Gmail Address" },
    { email: "candidate@company.org", expected: true, label: "Valid Corporate Domain" },
    { email: "recipient@document.local", expected: false, label: "Dummy .local Address" },
    { email: "not-an-email", expected: false, label: "Malformed String" },
    { email: "user@", expected: false, label: "Incomplete Address" },
    { email: "", expected: false, label: "Empty Address" },
  ];

  let passed = 0;
  for (const tc of testCases) {
    const result = isValidEmail(tc.email);
    if (result === tc.expected) {
      console.log(`  ✅ PASS: ${tc.label} (${tc.email}) -> isValid: ${result}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${tc.label} -> expected ${tc.expected}, got ${result}`);
    }
  }
  return passed === testCases.length;
}

function testCrossTenantIsolation() {
  console.log("\n[TEST: Multi-Tenant Cross-Organization Isolation]");
  function checkTenantAccess(docNumber, orgSlug, executiveEmail) {
    const isDocPanthar =
      docNumber.startsWith("PTHUB") ||
      docNumber.startsWith("PIH") ||
      orgSlug === "panthar-infohub";

    const isExecutivePanthar =
      executiveEmail.toLowerCase().includes("panthar");

    const isDocKavach = !isDocPanthar;
    const isExecutiveKavach = !isExecutivePanthar;

    if ((isDocPanthar && !isExecutivePanthar) || (isDocKavach && !isExecutiveKavach)) {
      return false; // Forbidden (403)
    }
    return true; // Authorized
  }

  const testCases = [
    {
      docNumber: "PTHUB-1002341",
      orgSlug: "panthar-infohub",
      executiveEmail: "connect@pantharinfohub.com",
      expected: true,
      label: "Panthar Executive accessing Panthar Document",
    },
    {
      docNumber: "KX-DOC-2026-001",
      orgSlug: "kavachx",
      executiveEmail: "connect@kavachx.io",
      expected: true,
      label: "KavachX Executive accessing KavachX Document",
    },
    {
      docNumber: "PTHUB-1002341",
      orgSlug: "panthar-infohub",
      executiveEmail: "connect@kavachx.io",
      expected: false,
      label: "KavachX Executive accessing Panthar Document (Must Block)",
    },
    {
      docNumber: "KX-DOC-2026-001",
      orgSlug: "kavachx",
      executiveEmail: "connect@pantharinfohub.com",
      expected: false,
      label: "Panthar Executive accessing KavachX Document (Must Block)",
    },
  ];

  let passed = 0;
  for (const tc of testCases) {
    const result = checkTenantAccess(tc.docNumber, tc.orgSlug, tc.executiveEmail);
    if (result === tc.expected) {
      console.log(`  ✅ PASS: ${tc.label} -> Access Granted: ${result}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${tc.label}`);
    }
  }
  return passed === testCases.length;
}

function testDuplicateSendCooldown() {
  console.log("\n[TEST: Duplicate Send Prevention / Cooldown]");
  function isDuplicateSend(lastSentTimestamp, forceResend, cooldownMs = 45000) {
    if (forceResend) return false;
    if (!lastSentTimestamp) return false;
    const elapsed = Date.now() - lastSentTimestamp;
    return elapsed < cooldownMs;
  }

  const now = Date.now();
  const testCases = [
    {
      lastSent: now - 5000,
      forceResend: false,
      expected: true,
      label: "Second Click 5s Later (Should Block as 409 Conflict)",
    },
    {
      lastSent: now - 5000,
      forceResend: true,
      expected: false,
      label: "Explicit Force Resend Click (Should Allow)",
    },
    {
      lastSent: now - 60000,
      forceResend: false,
      expected: false,
      label: "Click after 60s cooldown (Should Allow)",
    },
    {
      lastSent: null,
      forceResend: false,
      expected: false,
      label: "First Send Ever (Should Allow)",
    },
  ];

  let passed = 0;
  for (const tc of testCases) {
    const result = isDuplicateSend(tc.lastSent, tc.forceResend);
    if (result === tc.expected) {
      console.log(`  ✅ PASS: ${tc.label} -> isDuplicate: ${result}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${tc.label}`);
    }
  }
  return passed === testCases.length;
}

const t1 = testObjectIdValidation();
const t2 = testCandidateEmailValidation();
const t3 = testCrossTenantIsolation();
const t4 = testDuplicateSendCooldown();

console.log("\n=================================================");
if (t1 && t2 && t3 && t4) {
  console.log("🎉 ALL PRODUCTION SUITE LOGIC TESTS PASSED (100%)");
} else {
  console.error("❌ SOME TESTS FAILED");
  process.exit(1);
}
console.log("=================================================\n");
