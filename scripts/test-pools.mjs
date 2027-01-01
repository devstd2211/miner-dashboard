// Pure unit test: Node.js 24 (or 22.18+). No server startup, miner API, scans or network.
import assert from "node:assert/strict";
import test from "node:test";
import { poolStatsUrl, walletOf } from "../lib/pools.ts";

const sampleWallet = "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa";
const worker = `${sampleWallet}.fixture-worker`;
const base = "https://mininghashpool.com/";

test("exact MiningHashPool SOLO ports link without wallet or worker", () => {
  for (const port of [4661, 4662, 4663, 5661, 5662, 5663]) {
    assert.equal(poolStatsUrl("mininghashpool.com", worker, port), `${base}miner-dashboard/?lang=en`);
  }
});
test("Together V1/V2 map to each exact coin-mode page", () => {
  for (const [ports, page] of [[[4771,5771],"together/btc/"],[[4772,5772],"together/"],[[4773,5773],"together/vmesh/"]]) {
    for (const port of ports) assert.equal(poolStatsUrl("MiningHashPool.COM", worker, port), base + page);
  }
});
test("generic, inline port, and matching separate port", () => {
  assert.equal(poolStatsUrl(" mininghashpool.com ", worker), base);
  assert.equal(poolStatsUrl("mininghashpool.com:9999", worker), base);
  assert.equal(poolStatsUrl("stratum+tcp://mininghashpool.com:4661", worker), `${base}miner-dashboard/?lang=en`);
  assert.equal(poolStatsUrl("stratum2+tcp://mininghashpool.com:5773", worker, 5773), `${base}together/vmesh/`);
});
test("reject deceptive hosts, paths and malformed/conflicting ports", () => {
  for (const host of ["mininghashpool.com.evil.example", "evilmininghashpool.com", "sub.mininghashpool.com", "mininghashpool.com@evil.example", "mininghashpool.com/path", "https://mininghashpool.com", "mininghashpool.com:99999", "mininghashpool.com:0", "mininghashpool.com:-1", "mininghashpool.com?wallet=hidden"]) {
    assert.equal(poolStatsUrl(host, worker), undefined, host);
  }
  for (const port of [0, -1, 1.5, 65536, NaN]) assert.equal(poolStatsUrl("mininghashpool.com", worker, port), undefined);
  assert.equal(poolStatsUrl("mininghashpool.com:4661", worker, 4772), undefined);
});
test("no personal data included even for BCH/VMESH or arbitrary usernames", () => {
  for (const user of [worker,"bitcoincash:qfixture", "vm1qfixture.worker", "private-name", undefined]) {
    for (const port of [undefined,4662,4772,4773]) {
      const url = new URL(poolStatsUrl("mininghashpool.com",user,port));
      assert.equal(url.origin,base.slice(0,-1));
      assert.equal(url.username,"");
      assert.equal(url.password,"");
      assert.ok([...url.searchParams.keys()].every(key=>key === "lang"));
      assert.ok(!url.href.includes("fixture"));
    }
  }
});
test("preserve existing Braiins Solo, CKPool and unknown pool links", () => {
  assert.equal(walletOf(worker),sampleWallet);
  assert.equal(poolStatsUrl("solo.stratum.braiins.com",worker,3333),`https://solo.braiins.com/stats/${sampleWallet}`);
  assert.equal(poolStatsUrl("eusolo.ckpool.org",worker,3333),`https://eusolo.ckpool.org/users/${sampleWallet}`);
  assert.equal(poolStatsUrl("eusolo.ckpool.org",undefined,3333),"https://eusolo.ckpool.org/");
  assert.equal(poolStatsUrl("unknown.example",worker,3333),undefined);
});
