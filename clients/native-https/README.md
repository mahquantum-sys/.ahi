# AHI Connect — native HTTPS prototype (Windows)

Scope: three exact private hostnames, using loopback Caddy to render the existing Cloudflare-hosted public content. Not a public DNS delegation, not an enterprise CA, not the corporate website migration. No administrator access through this prototype. No client device has been modified. Caddy configuration has not been runtime-validated on Windows.

1. Download Caddy for Windows from https://caddyserver.com/download (standard binary). Place caddy.exe beside Caddyfile in a dedicated folder accessible only to your Windows user. In PowerShell from that folder run `./caddy.exe validate --config Caddyfile --adapter caddyfile`. Stop if validation fails or port 443 is already in use. Do not terminate other services.
2. Disable the existing AHI Connect extension while testing native mode; otherwise it will redirect to workers.dev.
3. Run `./caddy.exe run --config Caddyfile --adapter caddyfile`. The config listens on loopback only, does not automatically install a root certificate, disables HTTP redirects and verifies upstream HTTPS normally.
4. With explicit informed consent, use an administrator text editor to open `C:\Windows\System32\drivers\etc\hosts`. Back it up first; append only the entries in hosts.example, provided no conflicting entries exist. Save, flush DNS with `ipconfig /flushdns`, and restart Chrome if necessary. These entries apply only on this computer. No system-wide DNS server change is needed.
5. Caddy generates a local root in `ahi-local-data/pki/authorities/local/root.crt`. Verify the file belongs to this instance. Trusting a root CA is security-sensitive: it can authorize certificates for other names if its private key is compromised. Protect the entire data directory; never upload or share it. Only if you explicitly accept that risk, import the public root certificate into the current user's Trusted Root Certification Authorities store using Windows Certificate Manager (certmgr.msc). Do not import private keys. Never bypass certificate warnings. Restart Chrome.
6. Test https://mahquantum.ahi/ and https://api.mahquantum.ahi/; the latter should show JSON. If there is any TLS error, stop and diagnose rather than bypassing.
7. To undo: stop this Caddy instance with Ctrl+C, remove only the three added hosts entries (keep unrelated entries), remove only the corresponding local root certificate from the current user trust store after matching its thumbprint, flush DNS, and restart Chrome. Re-enable compatibility extension if desired.

The Cloudflare Worker remains online regardless of the client. Caddy must run on each device using native access; global users can use the public gateway without this setup. No automatic installation or trust changes are provided.

Reference: https://caddyserver.com/docs/caddyfile/options ; https://caddyserver.com/docs/caddyfile/directives/tls ; https://caddyserver.com/docs/caddyfile/directives/reverse_proxy .
