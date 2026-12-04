import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import { zipEntries, sensoryNames } from "../scripts/content.mjs";
import { addSensoryAccess } from "../scripts/sensory-access.mjs";

const zip = zipEntries(readFileSync(new URL("../sen/NOVA-Sensory-Games-v3.zip", import.meta.url)));
test("all five sensory games receive the checked bridge and remain valid scripts", () => {
  for (const id of sensoryNames) {
    const original = zip.find((entry) => entry.name === "nova-sensory/" + id + ".html").extract().toString("utf8");
    const built = addSensoryAccess(original,id);
    assert.match(built, /calm=window\.novaGamePrefs\.reduced/);
    assert.match(built, /muted=true/);
    assert.match(built, /Sound off in settings/);
    assert.match(built, /id="nova-game-keys"/);
    for (const [, script] of built.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(script);
  }
  assert.equal(addSensoryAccess("<html></html>","unrelated"),"<html></html>");
});
