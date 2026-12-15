/**
 * Phase 0: Dirty Dozen Firestore Security Rules Verification Suite
 * Verifies all 12 security invariants from security_spec.md against firestore.rules.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const rulesPath = fs.existsSync("firestore.rules")
  ? "firestore.rules"
  : "DRAFT_firestore.rules";
const rules = fs.readFileSync(rulesPath, "utf8");

test("Rules use rules_version 2 and default-deny catch-all first", () => {
  assert.match(rules, /rules_version\s*=\s*'2';/);
  assert.match(
    rules,
    /match\s+\/databases\/\{database\}\/documents\s*\{\s*match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;\s*\}/,
  );
});

test("Dirty Dozen #1: Admin email check strictly requires email_verified == true", () => {
  assert.match(
    rules,
    /request\.auth\.token\.email\s*==\s*'arii\.barrienttos@gmail\.com'\s*&&\s*request\.auth\.token\.email_verified\s*==\s*true/,
  );
});

test("Dirty Dozen #2 & #9: PII orders/assets are Admin-only reads and public products require activo == true", () => {
  assert.match(rules, /match\s+\/products\/\{productId\}[\s\S]*?allow\s+get:\s*if\s+isValidId\(productId\)\s*&&\s*\(existing\(\)\.activo\s*==\s*true\s*\|\|\s*isAdmin\(\)\);/);
  assert.match(rules, /match\s+\/products\/\{productId\}[\s\S]*?allow\s+list:\s*if\s+existing\(\)\.activo\s*==\s*true\s*\|\|\s*isAdmin\(\);/);
  assert.match(rules, /match\s+\/orders\/\{orderId\}[\s\S]*?allow\s+get:\s*if\s+isSignedIn\(\)\s*&&\s*isValidId\(orderId\)\s*&&\s*isAdmin\(\);/);
  assert.match(rules, /match\s+\/orders\/\{orderId\}[\s\S]*?allow\s+list:\s*if\s+isSignedIn\(\)\s*&&\s*isAdmin\(\);/);
});

test("Dirty Dozen #3, #4, #7, #8: Order create enforces pendiente status, strict keys, bounds, and request.time", () => {
  assert.match(rules, /function\s+isValidOrderCreate\(data\)/);
  assert.match(rules, /data\.estado\s*==\s*'pendiente'/);
  assert.match(rules, /data\.keys\(\)\.hasAll\(/);
  assert.match(rules, /data\.keys\(\)\.hasOnly\(/);
  assert.match(rules, /data\.createdAt\s*==\s*request\.time/);
  assert.match(rules, /data\.updatedAt\s*==\s*request\.time/);
  assert.match(rules, /data\.items\.size\(\)\s*<=\s*25/);
});

test("Dirty Dozen #5 & #6: Order assets enforce parent order existence, pending state, and 450KB cap", () => {
  assert.match(rules, /match\s+\/assets\/\{assetId\}/);
  assert.match(
    rules,
    /exists\(\/databases\/\$\(database\)\/documents\/orders\/\$\(orderId\)\)/,
  );
  assert.match(
    rules,
    /get\(\/databases\/\$\(database\)\/documents\/orders\/\$\(orderId\)\)\.data\.estado\s*==\s*'pendiente'/,
  );
  assert.match(rules, /val\.size\(\)\s*<=\s*450000/);
});

test("Dirty Dozen #10, #11, #12: Admin-only mutations, locked admin escalation, and immutable order updates", () => {
  assert.match(rules, /match\s+\/admins\/\{uid\}[\s\S]*?allow\s+create:\s*if\s+isSignedIn\(\)\s*&&\s*isValidId\(uid\)\s*&&\s*isValidAdminUser\(incoming\(\)\)\s*&&\s*isAdmin\(\);/);
  assert.match(rules, /incoming\(\)\.createdAt\s*==\s*existing\(\)\.createdAt/);
  assert.match(rules, /incoming\(\)\.codigo\s*==\s*existing\(\)\.codigo/);
  assert.match(
    rules,
    /incoming\(\)\.diff\(existing\(\)\)\.affectedKeys\(\)\.hasOnly\(\['estado',\s*'notaAdmin',\s*'updatedAt'\]\)/,
  );
});
