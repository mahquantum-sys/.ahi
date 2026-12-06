-- Initial migration 0001 is retained; no existing cloud database was found.
CREATE TABLE records_v2(name TEXT NOT NULL REFERENCES domains(name),type INTEGER NOT NULL CHECK(type IN (1,16,28)),value TEXT NOT NULL,ttl INTEGER NOT NULL CHECK(ttl BETWEEN 60 AND 86400),PRIMARY KEY(name,type,value));
INSERT INTO records_v2 SELECT name,type,value,ttl FROM records;
DROP TABLE records;
ALTER TABLE records_v2 RENAME TO records;
UPDATE domains SET status='active' WHERE name='mahquantum.ahi' AND status='reserved';
INSERT OR IGNORE INTO records(name,type,value,ttl) VALUES('mahquantum.ahi',16,'AHI Network private registry',300);
