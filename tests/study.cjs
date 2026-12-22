const {chromium}=require('playwright'),assert=require('node:assert/strict');
module.exports=async function(){
 const b=await chromium.launch({channel:'chrome',headless:true});
 const url=process.env.TEST_URL || 'http://127.0.0.1:8087';
 const random=require('node:crypto').randomUUID().replaceAll('-','').slice(0,12);
 const password='test-'+random+'-only';
 const errors=[];
 async function open(width){
  let p=await b.newPage({viewport:{width,height:930}});p.setDefaultTimeout(6000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>399&&!r.url().includes('favicon'))console.log(r.status(),r.url().split('/').pop())});
  await p.goto(url);await p.waitForSelector('.hero');return p;
 }
 async function login(p,name,create){
  await p.click('#account');if(create)await p.click('#switch-account');
  await p.fill('#username',name);await p.fill('#password',password);await p.click('#submit-account');
  await p.waitForSelector('h1:text("My library")');await p.waitForFunction(()=>!pending&&!saving&&!blocked)
 }
 try{
  const p=await open(1360);

  await p.fill('#query','cache');await p.press('#query','Enter');await p.click('[data-save]');await p.click('[data-plan]');
  await login(p,'a'+random,true);await p.waitForSelector('.item b:text("Cache mapping")');
  await p.click('.item a');await p.click('#start');await p.click('#pause');await p.click('[data-review="3"]');
  await p.waitForSelector('#pick');await p.waitForFunction(()=>!pending&&!saving&&!blocked);console.log('Account and revision saved');
  const m=await open(390);
  await m.click('#account');await m.click('#dismiss');
  await login(m,'a'+random,false);await m.click('[href="#library/2"]');await m.waitForSelector('[data-cancel]');console.log('Second device restored review');
  await m.click('#account');await m.click('#sign-out');await m.waitForSelector('.hero');await m.waitForSelector('#account:has-text("Sign in")');
  assert.equal((await m.request.get(url+'/api/progress')).status(),401);
  await login(m,'b'+random,true);assert.equal(await m.locator('.item').count(),0);
  const api=await m.request.get(url+'/api/progress');const current=await api.json();assert.deepEqual(current.progress.reviews,{});
  assert.equal((await m.request.put(url+'/api/progress',{data:current})).status(),403);
  const sess=await (await m.request.get(url+'/api/session')).json();
  const headers={[sess.header]:sess.token};
  assert.equal((await m.request.put(url+'/api/progress',{data:{...current,revision:0},headers})).status(),409);
  assert.equal((await m.request.put(url+'/api/progress',{data:{...current,progress:{...current.progress,lang:'unexpected'}},headers})).status(),400);
  assert.deepEqual(errors,[]);console.log('PASS account isolation, logout, CSRF, stale writes, invalid inputs');
 }finally{await b.close()}
}
if (require.main === module) module.exports().catch(error=>{console.error(error);process.exitCode=1});
