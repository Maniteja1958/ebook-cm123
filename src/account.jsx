import React,{useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {db,must,useUser} from './lib'

export function Login(){const[msg,setMsg]=useState(''),[up,setUp]=useState(false),[see,setSee]=useState(false),[keep,setKeep]=useState(true),[email,setEmail]=useState('')
 const redirectTo=location.origin+'/account',show=(e,ok='')=>setMsg(e?.message||ok)
 async function submit(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));localStorage.setItem('keep',keep?'1':'0')
  if(up){const{data,error}=await db.auth.signUp({...f,options:{emailRedirectTo:redirectTo}});show(error,data.session?'':'Check your email to verify.')}
  else show((await db.auth.signInWithPassword(f)).error)}
 const social=async p=>{localStorage.setItem('keep',keep?'1':'0');show((await db.auth.signInWithOAuth({provider:p,options:{redirectTo}})).error)}
 return <div className="hero"><h1>Discover eBook Genres & Formats</h1><div className="rule"/>
 <div className="card"><h2>Welcome</h2><p className="sub">Sign in to access your digital library, categories, and reading stats.</p>
  <div className="tabs">{[['Sign In',false],['Create Account',true]].map(([t,v])=><button key={t} type="button" aria-pressed={up===v} onClick={()=>{setUp(v);setMsg('')}}>{t}</button>)}</div>
  <form onSubmit={submit}><label htmlFor="em">Email Address</label><input id="em" name="email" type="email" required placeholder="enter your email address" value={email} onChange={e=>setEmail(e.target.value)}/>
   <div className="row"><label htmlFor="pw">Password</label><button type="button" onClick={async()=>email?show((await db.auth.resetPasswordForEmail(email,{redirectTo})).error,'Reset link sent.'):setMsg('Enter your email first.')}>Forgot Password?</button></div>
   <div className="pw"><input id="pw" name="password" type={see?'text':'password'} required minLength={8} placeholder="••••••••••••"/><button type="button" onClick={()=>setSee(!see)}>{see?'Hide':'Show'}</button></div>
   <label className="keep"><input type="checkbox" checked={keep} onChange={e=>setKeep(e.target.checked)}/> Keep me signed in on this device</label>
   <button className="go">{up?'Create Account':'Sign In'}</button></form>
  <div className="or">or continue with</div>
  <div className="social"><button onClick={()=>social('facebook')}>Facebook</button><button onClick={()=>social('google')}>Google</button><button onClick={()=>setMsg('Instagram sign-in is not available yet.')}>Instagram</button></div>
  <p className="sub">{up?'Already have an account? ':'New to PageWise? '}<button type="button" onClick={()=>setUp(!up)}><b>{up?'Sign In':'Create Account'}</b></button></p>
  <p role="status" className="sub">{msg}</p></div></div>}

export default function Account(){const user=useUser(),[d,setD]=useState(),[ids,setIds]=useState([]),[msg,setMsg]=useState(''),[pw,setPw]=useState('')
 const load=async()=>{try{
  const q=async t=>must(await db.from(t).select('*,ebooks(title,slug,pdf_path)').eq('user_id',user.id))
  setD({wish:await q('wishlist'),reviews:await q('reviews')});setIds(must(await db.auth.getUserIdentities()).identities)
 }catch(e){setMsg(e.message)}}
 useEffect(()=>{if(user)load()},[user?.id])
 if(user===undefined)return <p>Loading…</p>
 if(!user)return <Login/>
 const list=(title,rows,extra)=><section><h2 className="font-serif text-2xl">{title}</h2>{!rows?.length&&<p>Nothing yet.</p>}{rows?.map(r=><p key={r.ebook_id+title}>{r.ebooks?<Link to={`/book/${r.ebooks.slug}`}>{r.ebooks.title}</Link>:'Unavailable ebook'} {extra?.(r)}</p>)}</section>
 return <div className="space-y-6"><p>{user.email} · <button onClick={()=>db.auth.signOut()}>Log out</button></p><p role="status">{msg}</p>
  {list('Wishlist',d?.wish)}{list('My reviews',d?.reviews,r=>`· ${r.rating}/5 ${r.comment||''}`)}
  <section><h2 className="font-serif text-2xl">Connected logins</h2>{ids.map(i=><p key={i.identity_id}>{i.provider} {ids.length>1&&<button onClick={async()=>{const{error}=await db.auth.unlinkIdentity(i);error?setMsg(error.message):load()}}>Disconnect</button>}</p>)}
  {['google','facebook','github','azure'].filter(p=>!ids.some(i=>i.provider===p)).map(p=><button key={p} className="mr-3" onClick={async()=>{const{error}=await db.auth.linkIdentity({provider:p,options:{redirectTo:location.href}});if(error)setMsg(error.message)}}>Connect {p==='azure'?'microsoft':p}</button>)}</section>
  <section className="flex max-w-sm gap-2"><input className="field" type="password" placeholder="New password" value={pw} onChange={e=>setPw(e.target.value)}/><button className="btn" onClick={async()=>{const{error}=await db.auth.updateUser({password:pw});setMsg(error?.message||'Password changed.');setPw('')}}>Change</button></section></div>}
