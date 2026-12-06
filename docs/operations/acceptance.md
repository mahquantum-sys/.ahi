# Acceptance evidence (development)

| ID | Expected | Actual | Status | Evidence |
|---|---|---|---|---|
| REG-01 | 26 initial names | D1 returned 26 | Pass | Cloudflare migration query |
| REG-02 | mahquantum.ahi active | Active, TXT TTL 300 | Pass | Cloudflare D1 query |
| DNS-01 | Wire unit tests | A/AAAA/TXT and basic errors tested | Pass | https://github.com/mahquantum-sys/.ahi/actions/runs/47595255072 |
| DNS-02 | Authenticated live TXT resolution | Not exercised with owner's secret | Blocked | Owner token required |
| HOST-01 | Gateway lookup returns existing HTTPS link | api.mahquantum.ahi points to health | Pass | https://github.com/mahquantum-sys/.ahi/actions/runs/47595367858 |
| HOST-02 | Native private HTTPS | Not implemented | Blocked | Private routing and PKI missing |
| SEC-01 | Unauthenticated origin writes blocked | HTTP 401 | Pass | Smoke run 47595367858 |
| SEC-02 | Authenticated administrator flow | Owner login not confirmed | Blocked | Secure owner token |
| MAIL-01 | Genuine public email send/receive | Not configured or tested | Blocked | Approved test subdomain and sender verification required |
| CLIENT-01 | Chrome/Edge and Windows compatibility | Source committed; device testing pending | Partial | clients/ |
| COST-01 | No paid upgrades initiated | No paid resource or new subscription initiated | Partial | Owner Free screenshot; billing API denied |
| VERCEL-01 | Static portal deployed | Source/config committed, not deployed | Partial | apps/portal/ |

Not a production security certification. Full directive acceptance remains incomplete.
