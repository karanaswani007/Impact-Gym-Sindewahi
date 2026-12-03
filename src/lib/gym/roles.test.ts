import assert from "node:assert/strict";
import test from "node:test";
import { canManageGym, canManageRoles } from "./roles.ts";

test("super admin retains owner tools and can manage roles", () => {
  assert.equal(canManageGym("super_admin"), true);
  assert.equal(canManageRoles("super_admin"), true);
});

test("owners can use gym tools but cannot change account roles", () => {
  assert.equal(canManageGym("owner"), true);
  assert.equal(canManageRoles("owner"), false);
});

test("members have no management access", () => {
  assert.equal(canManageGym("member"), false);
  assert.equal(canManageRoles("member"), false);
});
