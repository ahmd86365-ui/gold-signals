import { test } from "node:test";
import assert from "node:assert/strict";
import { isNavLinkActive, PRIMARY_NAV_LINKS } from "../navigation.ts";

test("isNavLinkActive: root route matches only the exact root pathname", () => {
  assert.equal(isNavLinkActive("/", "/"), true);
  assert.equal(isNavLinkActive("/strategies", "/"), false);
});

test("isNavLinkActive: a nested pathname under a route is still active", () => {
  assert.equal(isNavLinkActive("/strategies", "/strategies"), true);
  assert.equal(isNavLinkActive("/strategies/foo", "/strategies"), true);
});

test("isNavLinkActive: an unrelated route is never active", () => {
  assert.equal(isNavLinkActive("/backtest-lab", "/strategies"), false);
});

test("isNavLinkActive: a same-page anchor link is never marked active, even on the page it anchors into", () => {
  // Regression: stripping the hash from "/#full-analysis" used to leave "/",
  // which collided with Overview's own "/" route and marked BOTH current at once.
  assert.equal(isNavLinkActive("/", "/#full-analysis"), false);
});

test("isNavLinkActive: at most one PRIMARY_NAV_LINKS entry is ever active for a given pathname", () => {
  for (const pathname of ["/", "/strategies", "/backtest-lab", "/some/other/route"]) {
    const activeCount = PRIMARY_NAV_LINKS.filter((link) => isNavLinkActive(pathname, link.href)).length;
    assert.ok(activeCount <= 1, `expected at most 1 active link for ${pathname}, got ${activeCount}`);
  }
});
