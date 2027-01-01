// Web stats page of the pool a miner is connected to, for the wallet it mines to.
// The stratum user is "<bitcoin address>[.<worker>]" on solo pools.

const BTC_ADDRESS = /^(bc1|tb1|[13])[a-zA-HJ-NP-Z0-9]{20,90}$/;

/** "bc1q…xyz.worker3" -> "bc1q…xyz", or undefined if the user is not a bitcoin address. */
export function walletOf(user?: string): string | undefined {
  const addr = user?.trim().split(".")[0];
  return addr && BTC_ADDRESS.test(addr) ? addr : undefined;
}

/**
 * Stats page for known pools (checked by hand):
 *   Braiins Solo  solo.stratum.braiins.com -> https://solo.braiins.com/stats/<address>
 *   ckpool solo   solo.ckpool.org, eusolo.ckpool.org, ... -> https://<host>/users/<address>
 *   MiningHashPool -> generic/coin-mode dashboard; enter an address manually there.
 * Unknown pools get no link rather than a guessed one.
 */
export function poolStatsUrl(host?: string, user?: string, port?: number): string | undefined {
  // Use only the exact domain and a known endpoint. Never forward a wallet or worker name.
  const mhp = /^(?:(?:stratum\+tcp|stratum2\+tcp):\/\/)?mininghashpool\.com(?::([0-9]{1,5}))?$/i.exec(host?.trim() ?? "");
  if (mhp) {
    const embeddedPort = mhp[1] === undefined ? undefined : Number(mhp[1]);
    const validPort = (value: number | undefined) =>
      value === undefined || (Number.isInteger(value) && value >= 1 && value <= 65535);
    if (!validPort(embeddedPort) || !validPort(port)) return undefined;
    if (embeddedPort !== undefined && port !== undefined && embeddedPort !== port) return undefined;
    switch (port ?? embeddedPort) {
      case 4661: case 4662: case 4663:
      case 5661: case 5662: case 5663:
        return "https://mininghashpool.com/miner-dashboard/?lang=en";
      case 4771: case 5771:
        return "https://mininghashpool.com/together/btc/";
      case 4772: case 5772:
        return "https://mininghashpool.com/together/";
      case 4773: case 5773:
        return "https://mininghashpool.com/together/vmesh/";
      default:
        return "https://mininghashpool.com/";
    }
  }
  const h = host?.trim().toLowerCase().replace(/^stratum\+tcp:\/\//, "");
  const addr = walletOf(user);
  if (!h) return undefined;
  if (h.endsWith("braiins.com") && h.includes("solo")) {
    return addr ? `https://solo.braiins.com/stats/${addr}` : "https://solo.braiins.com/";
  }
  if (/^[a-z]*solo\.ckpool\.org$/.test(h)) {
    return addr ? `https://${h}/users/${addr}` : `https://${h}/`;
  }
  return undefined;
}
