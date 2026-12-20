import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { createServer } from 'vite'

test('restore accepts complete records and rejects unsafe or incompatible data', async t => {
  const vite = await createServer({
    configFile:false, envFile:false,
    server:{middlewareMode:true, hmr:false, watch:null},
    optimizeDeps:{noDiscovery:true, include:[]},
  })
  t.after(() => vite.close())
  const {parseBackup} = await vite.ssrLoadModule('/src/Cloud.tsx')
  const plan = {
    id:'1234-4321-56-78', puja:'satyanarayana', region:'bengali', people:5,
    created:new Date().toISOString(), step:1, status:{flowers:'bought'}, prices:{flowers:'80.50'},
    custom:[{id:'98-7654-32-10', name:'ফুল', quantity:'২'}],
  }
  const settings = {name:'অঞ্জলি', lang:'bn', translation:'hi', region:'bengali', onboarded:true}
  const backup = {
    preferences:settings, plans:[plan], calendarCity:'profile',
    festivals:{['pradosha-'+new Date().toISOString().slice(0,10)+'-0']:true},
    savedShlokas:['gayatri'], history:['vakratunda'],
  }
  assert.deepEqual(await parseBackup(backup), backup)
  const regional = {
    ...backup, preferences:{...settings,lang:'ks',translation:'sat',region:'tamil'}, calendarCity:'kannada',
    plans:[{...plan,puja:'shiva',region:'tamil'}],
  }
  assert.deepEqual(await parseBackup(regional), regional)
  for(const change of [
    {preferences:{...settings,lang:'unknown'}}, {history:['unknown']},
    {preferences:{...settings,region:'unknown'}}, {calendarCity:'family'},
    {plans:[plan,plan]}, {festivals:{invalid:true}}, {unrecognized:true},
    {plans:[{...plan,status:{flowers:'skip'}}]}, {plans:[{...plan,puja:'unknown'}]},
    {plans:[{...plan,prices:{flowers:'-80'}}]}, {plans:[{...plan,step:99}]},
    {plans:[{...plan,id:'../bad'}]}, {plans:[{...plan,people:0}]},
  ]) {
    assert.equal(await parseBackup({...backup,...change}),null)
  }
})

test('cloud backups enforce ownership, replacement and payload constraints', async t => {
  const db = new PGlite()
  t.after(() => db.close())
  const alice = '00000000-0000-4000-8000-000000000001'
  const bob = '00000000-0000-4000-8000-000000000002'
  // Supply the auth objects and per-request identity provided by Supabase.
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    grant usage on schema auth to authenticated;
    create table auth.users (id uuid primary key);
    insert into auth.users values ('${alice}'), ('${bob}');
    create function auth.uid() returns uuid language sql stable as
      $$ select current_setting('request.jwt.claim.sub', true)::uuid $$;
  `)
  await db.exec(await readFile(new URL('../supabase/schema.sql', import.meta.url), 'utf8'))
  const save = (id, name) => db.query(`
    insert into public.sankh_backups (user_id, snapshot)
      values ($1, $2::jsonb)
    on conflict (user_id) do update set snapshot = excluded.snapshot
    returning user_id`, [id, JSON.stringify({preferences: {name}})])
  const read = async () => (await db.query('select user_id, snapshot from public.sankh_backups')).rows
  const signIn = id => db.query("select set_config('request.jwt.claim.sub', $1, false)", [id])

  await db.exec('set role anon')
  await assert.rejects(read, {code:'42501'})
  await assert.rejects(save(alice, 'anonymous'), {code:'42501'})
  await db.exec('set role authenticated')
  await signIn(alice)
  await save(alice, 'first')
  await save(alice, 'অঞ্জলি')
  assert.deepEqual(await read(), [{user_id:alice, snapshot:{preferences:{name:'অঞ্জলি'}}}])
  await assert.rejects(save(bob, 'wrong owner'), {code:'42501'})
  await assert.rejects(db.query('update public.sankh_backups set user_id = $1', [bob]), {code:'42501'})
  await assert.rejects(db.exec("update public.sankh_backups set snapshot='{}'"), {code:'23514'})
  await assert.rejects(save(alice, 'x'.repeat(1048576)), {code:'23514'})
  await assert.rejects(db.exec('delete from public.sankh_backups'), {code:'42501'})

  await signIn(bob)
  assert.deepEqual(await read(), [])
  await assert.rejects(save(alice, 'attempted overwrite'), {code:'42501'})
  await save(bob, 'B')
  const changed = await db.query('update public.sankh_backups set saved_at = now() returning user_id')
  assert.deepEqual(changed.rows, [{user_id:bob}])
  await db.exec('reset role')
  await db.query('delete from auth.users where id = $1', [bob])
  assert.deepEqual(await read(), [{user_id:alice, snapshot:{preferences:{name:'অঞ্জলি'}}}])
})
