import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
test("Review policies in local PostgreSQL with two simulated user IDs", async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated;
 create schema auth; create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select current_setting('test.uid',true)::uuid $$;
 grant usage on schema auth to authenticated;
 insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');`);
    await db.exec(readFileSync("supabase/001_reviews.sql", "utf8"));
    const insert =
      "insert into public.aegis_reviews(tool,needs_review) values (4,true)";
    await db.exec("set role anon");
    await assert.rejects(db.exec(insert), /permission denied/);
    await assert.rejects(
      db.exec("select * from public.aegis_reviews"),
      /permission denied/,
    );
    await db.exec(
      "reset role; set role authenticated; set test.uid='00000000-0000-0000-0000-000000000001'",
    );
    await db.exec(insert);
    const rows = async () =>
      (await db.query("select * from public.aegis_reviews")).rows;
    assert.equal((await rows()).length, 1);
    await assert.rejects(
      db.exec(
        "insert into public.aegis_reviews(owner_id,tool,needs_review) values ('00000000-0000-0000-0000-000000000002',1,true)",
      ),
      /permission denied/,
    );
    await assert.rejects(
      db.exec("update public.aegis_reviews set needs_review=false"),
      /permission denied/,
    );
    await assert.rejects(
      db.exec(
        "insert into public.aegis_reviews(tool,needs_review) values (5,true)",
      ),
      /check constraint/,
    );
    await db.exec("set test.uid='00000000-0000-0000-0000-000000000002'");
    assert.equal((await rows()).length, 0);
    await db.exec(insert);
    await db.exec("delete from public.aegis_reviews");
    assert.equal((await rows()).length, 0);
    await db.exec("set test.uid='00000000-0000-0000-0000-000000000001'");
    assert.equal((await rows()).length, 1);
  } finally {
    await db.close();
  }
});
