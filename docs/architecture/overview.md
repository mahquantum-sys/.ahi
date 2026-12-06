# Architecture

One registry Worker + D1; separate audited OpenInbox mail Worker and database planned. Private DNS is authenticated and does not recurse publicly. Gateway is public HTTPS, not native `.ahi` HTTPS. No invented origin mappings. Native mode requires trusted private PKI and local proxy or private origin. External mail requires approved public domain and verified sending provider. No existing DNS modifications without explicit approval. No paid upgrades, R2, or provider quota circumvention.
