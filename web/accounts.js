// Session credentials stay in an HttpOnly cookie. Only guest data lives in local storage.
const guestKey = 'notera-ui-1';
let session = null;
let revision = 0;
let pending = null;
let saving = null;
let blocked = false;
let registering = false;
const modal = $('account-dialog');
const accountForm = $('account-form');

function guestData() {
  try { return {...freshData(),...JSON.parse(localStorage.getItem(guestKey) || '{}')}; }
  catch { return freshData(); }
}

async function request(path,method='GET',body) {
  const headers = {Accept:'application/json'};
  if (method !== 'GET') headers[session.header] = session.token;
  if (body && !(body instanceof URLSearchParams)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }
  const res = await fetch('/api/'+path,{method,headers,body,credentials:'same-origin',
      cache:'no-store',signal:AbortSignal.timeout(12000)});
  if (!res.ok) throw Object.assign(new Error('Request failed'),{status:res.status});
  return res.status===204 || res.status===201 ? null : res.json();
}

function updateProfile() {
  const signed = Boolean(session?.username);
  $('account').textContent = signed ? 'Account' : 'Sign in';
  $('profile').hidden = !signed;
  $('profile-name').textContent = session?.username || '';
  $('account-title').textContent = signed ? 'Your account' : registering ? 'Create account' : 'Sign in';
  accountForm.hidden = signed;
  $('account-copy').textContent = registering
      ? 'Your guest progress will be copied into your new account.'
      : 'Continue your study plan. Guest progress stays on this device.';
  $('switch-account').textContent = registering ? 'Already registered? Sign in' : 'Create a free account';
  $('password').autocomplete = registering ? 'new-password' : 'current-password';
  $('password-rule').hidden = !registering;
  $('submit-account').textContent = registering ? 'Create account' : 'Sign in';
  $('account-error').textContent = '';
}

function syncMessage(message,reload=false) {
  blocked = true;
  $('sync-notice').hidden = false;
  $('sync-state').textContent = message;
  $('sync-warning').textContent = message;
  $('sync-retry').textContent = reload ? 'Reload' : 'Retry';
}

function flush() {
  if (saving || !pending || blocked) return saving;
  $('sync-state').textContent = 'Saving changes…';
  saving = (async()=>{
    while (pending && !blocked) {
      const snapshot = pending;
      pending = null;
      try {
        const result = await request('progress','PUT',{revision,progress:snapshot});
        revision = result.revision;
        $('sync-state').textContent = 'All changes saved to your account.';
      } catch (err) {
        pending ||= snapshot;
        const stale = [401,403,409].includes(err.status);
        syncMessage(stale ? 'Session expired or progress changed elsewhere. Export unsaved changes before reloading.'
                          : 'Changes are still unsaved. Check your connection and retry.',stale);
      }
    }
  })().finally(()=>{saving=null});
  return saving;
}

function persist() {
  if (!session?.username) {
    try { localStorage.setItem(guestKey,JSON.stringify(data)); }
    catch { say('Changes will last until you close this page.'); }
    return;
  }
  pending=structuredClone(data);
  flush();
}

async function loadAccount(create=false) {
  const result = await request('progress');
  revision = result.revision;
  data = result.progress || (create ? guestData() : freshData());
  $('sync-state').textContent = 'All changes saved to your account.';
  if (!result.progress) persist();
}

$('account').onclick = () => {
  registering=false;
  updateProfile();
  modal.showModal();
  if (!session?.username) $('username').focus();
};
$('dismiss').onclick = () => modal.close();
modal.onclose = () => accountForm.reset();
$('switch-account').onclick = () => {
  registering = !registering;
  updateProfile();
  $('username').focus();
};
$('profile-export').onclick = $('sync-export').onclick = exportData;
$('sync-retry').onclick = () => {
  if ($('sync-retry').textContent==='Reload') return location.reload();
  blocked=false;
  $('sync-notice').hidden=true;
  flush();
};
window.addEventListener('beforeunload',event=>{
  if (pending || saving) { event.preventDefault(); event.returnValue=true; }
});

accountForm.onsubmit = async event => {
  event.preventDefault();
  const fields = new URLSearchParams(new FormData(accountForm));
  const create = registering;
  $('submit-account').disabled = $('switch-account').disabled = true;
  $('account-error').textContent='';
  try {
    session = await request('session');
    if (session.username) return location.reload();
    if (create) await request('register','POST',fields);
    await request('login','POST',fields);
    session = await request('session');
    if (!session.username) throw new Error('Session missing');
    await loadAccount(create);
    modal.close();
    updateProfile();theme();location.hash='library';route();
    say(create?'Your account is ready.':'Welcome back.');
  } catch (err) {
    if (session?.username) return location.reload();
    $('account-error').textContent = ({
      400:'Check your username and password length.',
      401:'Incorrect username or password.',
      403:'Your session expired. Please try again.',
      409:'That username is taken. Try another or sign in.'
    })[err.status] || 'Could not reach Notera. Open the website through the Spring Boot server.';
  } finally { $('submit-account').disabled = $('switch-account').disabled = false; }
};
$('sign-out').onclick = async()=>{
  $('sign-out').disabled = true;
  try {
    await flush();
    if (pending || blocked) throw new Error();
    await request('logout','POST');
    session=null;revision=0;
    location.replace(location.pathname+'#explore');
    location.reload();
  } catch {
    $('account-error').textContent = 'Could not sign out. Check your connection and save changes first.';
  } finally { $('sign-out').disabled=false; }
};
async function boot(){
  $('account').disabled=true;
  data=guestData();
  try {
    if (location.protocol==='file:') throw new Error('No server');
    session=await request('session');
    if (session.username) await loadAccount();
  } catch {
    if (session?.username) {
      $('main').textContent='Your study plan could not load. Reload to try again.';
      syncMessage('Unable to load account data.',true);
      $('sync-export').hidden=true;
      return;
    }
    session=null;
    $('sync-warning').textContent='Guest mode. Start the Notera server to use accounts.';
    $('sync-notice').hidden=false;
    $('sync-retry').textContent='Reload';
  }
  $('account').disabled=false;
  updateProfile();theme();route();
  window.addEventListener('hashchange',route);
}
boot();
