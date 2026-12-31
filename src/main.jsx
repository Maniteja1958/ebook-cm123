import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,Link,useParams,useNavigate,useSearchParams} from 'react-router-dom'
import {db,cover,money,useUser} from './lib'
import Admin from './admin'
import Account,{Login} from './account'
import Actions from './actions'
import './index.css'

export function Detail({b,src,children}){return <article className="grid gap-8 md:grid-cols-[280px_1fr]">
 {src?<img src={src} alt={b.title} className="w-full rounded-lg shadow-xl"/>:<div className="aspect-[2/3] rounded-lg bg-stone-500/20"/>}
 <div><h1 className="font-serif text-4xl">{b.title||'Untitled'}</h1><p className="opacity-70">by {b.author}{b.ebook_categories&&` · ${b.ebook_categories.name}`}</p>
 <p className="my-4 text-2xl">{money(b.price)}</p><p className="mb-6 whitespace-pre-wrap">{b.description}</p>
 {b.purchase_url?.startsWith('https://')?<a className="btn" href={b.purchase_url} target="_blank" rel="noopener noreferrer">Buy now</a>:<span>Not on sale yet</span>}{children}</div></article>}

function Store(){const[list,set]=useState(),[params]=useSearchParams(),q=params.get('q')||'',[sort,setSort]=useState('new'),[err,setErr]=useState(''),[cat,setCat]=useState('')
 useEffect(()=>{db.from('ebooks').select('*,ebook_categories(name)').eq('status','published').order('created_at',{ascending:false}).then(({data,error})=>error?setErr(error.message):set(data))},[])
 if(err)return <p role="alert">{err}</p>
 if(!list)return <p>Loading…</p>
 const shown=list.filter(b=>`${b.title} ${b.author} ${b.ebook_categories?.name}`.toLowerCase().includes(q.toLowerCase())&&(!cat||b.ebook_categories?.name===cat))
 if(sort==='price')shown.sort((a,b)=>a.price-b.price)
 return <><div className="mb-6 flex gap-2">
 <select className="field !w-40" aria-label="Category" value={cat} onChange={e=>setCat(e.target.value)}><option value="">All categories</option>{[...new Set(list.map(b=>b.ebook_categories?.name).filter(Boolean))].map(n=><option key={n}>{n}</option>)}</select><select className="field !w-40" value={sort} onChange={e=>setSort(e.target.value)}><option value="new">Newest</option><option value="price">Price</option></select></div>
 {!shown.length&&<p>No ebooks found.</p>}
 <div className="grid grid-cols-2 gap-6 md:grid-cols-4">{shown.map(b=><Link key={b.id} to={`/book/${b.slug}`} className="transition hover:-translate-y-1">
 <img src={cover(b.cover_path)} alt="" className="aspect-[2/3] w-full rounded-lg object-cover shadow"/><h2 className="mt-2 font-serif text-lg">{b.title}</h2><p className="text-sm opacity-70">{b.author} · {b.ebook_categories?.name}</p><p>{money(b.price)}</p></Link>)}</div></>}

function Book(){const{slug}=useParams(),[b,set]=useState()
 useEffect(()=>{db.from('ebooks').select('*,ebook_categories(name)').eq('slug',slug).eq('status','published').maybeSingle().then(({data})=>set(data))},[slug])
 return b===undefined?<p>Loading…</p>:b?<Detail b={b} src={cover(b.cover_path)}><Actions b={b}/></Detail>:<p>Ebook not found.</p>}

function AdminLink(){const user=useUser(),[admin,setAdmin]=useState(false)
 useEffect(()=>{setAdmin(false);if(user)db.from('profiles').select('role').eq('id',user.id).single().then(({data})=>setAdmin(data?.role==='admin'))},[user?.id])
 return admin?<Link to="/admin">Admin</Link>:null}

function Header(){const go=useNavigate(),[params]=useSearchParams()
 const brand=<span><b>PageWise</b><small>Read a page, grow wiser.</small></span>
 return <header><Link to="/" className="brand"><img src="/logo.png" alt=""/>{brand}</Link>
  <nav><Link to="/">Explore Categories</Link><Link to="/">Book Types</Link><Link to="/about#features">Features</Link><Link to="/about">About</Link><AdminLink/></nav>
  <input type="search" aria-label="Search" placeholder="Search book types, genres, authors, topics..." value={params.get('q')||''} onChange={e=>go('/?q='+encodeURIComponent(e.target.value),{replace:location.pathname==='/'})}/>
  <Link to="/account" className="brand" title="My account"><i>PW</i>{brand}</Link></header>}

const About=()=><div className="space-y-4"><h1 className="font-serif text-4xl">About PageWise</h1><p>Discover eBooks, then buy them from the seller’s site.</p><h2 id="features" className="font-serif text-2xl">Features</h2><p>Browse by category, search, keep a wishlist and write reviews.</p></div>

createRoot(document.getElementById('root')).render(<BrowserRouter><Header/>
<main className="mx-auto max-w-5xl p-4"><Routes><Route path="/" element={<Store/>}/><Route path="/about" element={<About/>}/><Route path="/book/:slug" element={<Book/>}/><Route path="/account" element={<Account/>}/><Route path="/login" element={<Account/>}/><Route path="/admin" element={<Admin/>}/></Routes></main></BrowserRouter>)
