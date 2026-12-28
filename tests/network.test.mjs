import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { AgentNetwork, validateNetwork } from "../sites/makola-desk/runtime/kernel.js";

async function load(site, network) {
  const config = JSON.parse(await readFile(new URL(`../sites/${site}/${network}.network.json`, import.meta.url), "utf8"));
  const manifest = JSON.parse(await readFile(new URL(`../sites/${site}/agent-manifest.json`, import.meta.url), "utf8"));
  return { config, manifest, network: new AgentNetwork(config, network) };
}

test("Makola Desk publishes a valid two-agent network", async () => {
  const loaded = await load("makola-desk", "makola_desk");
  const problems = validateNetwork(loaded.network);
  assert.equal(problems.errors.length, 0, JSON.stringify(problems));
  assert.equal(loaded.manifest.networks[0].front_man, "desk_host");
  const names = loaded.config.tools.filter((tool) => tool.instructions).map((tool) => tool.name);
  assert.deepEqual(names.sort(), ["desk_host", "listing_scout"]);
  const host = loaded.config.tools.find((tool) => tool.name === "desk_host");
  assert.ok(host.tools.includes("listing_scout"));
  assert.ok(host.tools.some((t) => t.endsWith("/ama_pepper_stall")));
  assert.ok(host.tools.some((t) => t.endsWith("/kojo_tomato_stall")));
  assert.ok(host.tools.some((t) => t.endsWith("/adwoa_grain_stall")));
  assert.equal(loaded.manifest.peer_policy.mode, "closed");
  assert.ok(loaded.manifest.allowed_peers.some((p) => p.includes("ama-pepper-stall") || p === "http://localhost:8081"));
  assert.ok(loaded.manifest.allowed_peers.some((p) => p.includes("kojo-tomato-stall") || p === "http://[::1]:8082"));
  assert.ok(loaded.manifest.allowed_peers.some((p) => p.includes("adwoa-grain-stall") || p === "http://[::1]:8083"));
});

test("stall site publishes a callable network and sample board", async () => {
  const loaded = await load("ama-pepper-stall", "ama_pepper_stall");
  const problems = validateNetwork(loaded.network);
  assert.equal(problems.errors.length, 0, JSON.stringify(problems));
  assert.equal(loaded.manifest.actions.agentTools[0], "get_stall_state");
  const board = JSON.parse(await readFile(new URL("../sites/ama-pepper-stall/board.json", import.meta.url), "utf8"));
  assert.equal(board.sample, true);
});

test("published files contain no API keys", async () => {
  const files = [
    "../sites/makola-desk/agent-manifest.json",
    "../sites/makola-desk/makola_desk.network.json",
    "../sites/ama-pepper-stall/agent-manifest.json",
    "../sites/ama-pepper-stall/ama_pepper_stall.network.json",
  ];
  for (const file of files) {
    const text = await readFile(new URL(file, import.meta.url), "utf8");
    assert.equal(/sk-|api[_-]?key|otk_v1/i.test(text), false, file);
  }
});
