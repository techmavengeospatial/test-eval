import * as duckdb from '@duckdb/duckdb-wasm';

let db: duckdb.AsyncDuckDB;
let extensionsLoaded = false;

export async function getDB(): Promise<duckdb.AsyncDuckDB> {
  if (db && extensionsLoaded) {
    return db;
  }

  if (!db) {
    const bundle = await duckdb.selectBundle(duckdb.getJsDelivrBundle());
    const worker = new Worker(bundle.mainWorker!);
    const logger = new duckdb.ConsoleLogger();
    db = new duckdb.AsyncDuckDB(logger, worker);
    await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
  }

  if (!extensionsLoaded) {
    const c = await db.connect();
    await c.query(`INSTALL spatial;`);
    await c.query(`LOAD spatial;`);
    await c.query(`INSTALL httpfs;`);
    await c.query(`LOAD httpfs;`);
    await c.query(`INSTALL zipfs;`);
    await c.query(`LOAD zipfs;`);
    await c.close();
    extensionsLoaded = true;
  }

  return db;
}
