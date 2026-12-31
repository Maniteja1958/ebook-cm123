import React,{useEffect,useState} from 'react'
import {db,must} from './lib'

export default function Reports(){const[d,setD]=useState(),[q,setQ]=useState(''),[prov,setProv]=useState(''),[msg,setMsg]=useState('')
 const load=async()=>{try{
  const get=async(t,sel='*')=>must(await db.from(t).select(sel).order('created_at',{ascending:false}).limit(1000))
  setD({users:await get('profiles'),log:await get('audit_logs'),books:(await get('ebooks','id,created_at')).length})
 }catch(e){setMsg(e.message)}}
 useEffect(()=>{load()},[])
 if(!d)return <p>{msg||'Loading…'}</p>
 
 const h=t=><h2 className="pt-6 font-serif text-2xl">{t}</h2>
 return <div className="mb-8"><p>{d.users.length} users · {d.books} ebooks</p>
  {h('Users')}<div className="flex gap-2"><input className="field" placeholder="Search name or email" value={q} onChange={e=>setQ(e.target.value)}/><select className="field !w-40" value={prov} onChange={e=>setProv(e.target.value)}><option value="">All logins</option>{['email','google','facebook','github','azure'].map(p=><option key={p}>{p}</option>)}</select></div><p>{msg}</p>
  <div className="max-h-72 overflow-auto">{d.users.filter(u=>`${u.full_name} ${u.email}`.toLowerCase().includes(q.toLowerCase())&&(!prov||u.provider===prov)).map(u=><p key={u.id}>{u.email} · {u.provider} · joined {new Date(u.created_at).toLocaleDateString()} · {u.suspended?'Suspended':'Active'} {u.role!=='admin'&&<button onClick={async()=>{const{error}=await db.rpc('set_suspended',{target:u.id,value:!u.suspended});error?setMsg(error.message):load()}}>{u.suspended?'Reactivate':'Suspend'}</button>}</p>)}</div>
  {h('Admin activity')}<div className="max-h-48 overflow-auto">{d.log.map(l=><p key={l.id}>{new Date(l.created_at).toLocaleString()} · {l.action} · {l.table_name}</p>)}</div></div>}
