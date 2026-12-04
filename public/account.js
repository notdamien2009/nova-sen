/* Browser-only authentication. Public key, not a service-role secret. */
(()=>{'use strict';if(window.NovaAccount)return;
const URL='https://tkbhjbpiiierhjhjfjdd.supabase.co', KEY='sb_publishable_O16OX_55Ran6205HJOhw5w_5QAuwih3';
const KEYS=['nova-sen:family:v2','routine-studio:v1:state','nova:classroom-board:v1'];
const sdk=window.supabase;
const client=sdk?.createClient(URL,KEY,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'nova-golden-steps-auth'}});
let user=null, recovery=false, locked=false;
const callback=location.origin+'/sign-in';
if(client)client.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY')recovery=true;if(locked&&(event==='SIGNED_OUT'||(session?.user?.id&&session.user.id!==user?.id))){document.body?.replaceChildren();location.replace('/sign-in');}});
const ready=(async()=>{if(!client)throw Error('Account service could not load. Check your connection and reload.');const {data,error}=await client.auth.getSession();if(error)throw error;if(!data.session)return null;const result=await client.auth.getUser();if(result.error)throw result.error;user=result.data.user;return user;})();
// Prevent unhandled rejection while waiting for the caller to display the error.
ready.catch(()=>{});
function key(base){if(!user?.id)throw Error('No verified parent session');return `${base}:parent:${user.id}`;}
async function requireAccount({allowExpired=false}={}){try{const u=await ready;if(u&&!recovery){locked=true;if(!allowExpired&&window.GS_BILLING_ENFORCED===true&&!window.NovaAccount.billing){location.replace('/account?billing=unavailable');return false;}if(!allowExpired&&window.NovaAccount.billing){try{if(!await window.NovaAccount.billing.guard())return false;}catch(e){if(window.GS_BILLING_ENFORCED===true){location.replace('/account?billing=unavailable');return false;}console.warn('Trial service unavailable in preview');}}try{await window.NovaAccount.sync?.refresh();}catch(e){console.warn('Cloud unavailable; local copy retained',e.message);}return true;}}catch{}location.replace('/sign-in');return false;}
function snapshot(){const data={};for(const k of KEYS){const raw=localStorage.getItem(key(k));if(raw!==null)data[k]=JSON.parse(raw);}return data;}
function validate(data){if(!data||Array.isArray(data)||typeof data!=='object'||Object.keys(data).some(k=>!KEYS.includes(k)))throw Error('Invalid backup');const f=data[KEYS[0]],s=data[KEYS[1]],b=data[KEYS[2]];if(f&&(f.version!==2||!Array.isArray(f.profiles)||!f.profiles.some(p=>p.id===f.active)))throw Error('Invalid family workspace');if(s&&(s.version!==1||!Array.isArray(s.routine?.steps)))throw Error('Invalid routine workspace');if(b&&typeof b!=='object')throw Error('Invalid classroom board');if(new TextEncoder().encode(JSON.stringify(data)).length>4500000)throw Error('Backup exceeds 4.5 MB. Remove large custom photos before saving.');return data;}
function restore(data){validate(data);const old=KEYS.map(k=>[key(k),localStorage.getItem(key(k))]);try{for(const k of KEYS){if(Object.hasOwn(data,k))localStorage.setItem(key(k),JSON.stringify(data[k]));else localStorage.removeItem(key(k));}}catch(e){for(const [k,v] of old){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v);}catch{}}throw e;}}
function legacy(){const data={};for(const k of KEYS){const raw=localStorage.getItem(k);if(raw!==null)data[k]=JSON.parse(raw);}return data;}
window.NovaAccount={client,ready,require:requireAccount,key,callback,get user(){return user},get recovery(){return recovery},snapshot,validate,restore,legacy};
})();
