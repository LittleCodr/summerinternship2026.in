import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const script = /const theme = `([^`]+)`/.exec(readFileSync(new URL("../src/app/layout.tsx", import.meta.url), "utf8"))[1];
const themeAt = (hour, chosen = null) => {
  const document = { documentElement: { dataset: {} } };
  new Function("document", "sessionStorage", "Date", script)(document, { getItem: () => chosen }, class { getHours() { return hour; } });
  return document.documentElement.dataset.theme;
};

test("light from 6 am to 6 pm, dark otherwise, and the button's choice wins", () => {
  for (let h = 0; h < 24; h++) assert.equal(themeAt(h), h >= 6 && h < 18 ? "light" : "dark", `${h}:00`);
  assert.equal(themeAt(12, "dark"), "dark");
  assert.equal(themeAt(23, "light"), "light");
});
