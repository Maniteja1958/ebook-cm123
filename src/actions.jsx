import React,{useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {db,useUser} from './lib'

export default function Actions({b}){const user=useUser(),[msg,setMsg]=useState(''),[reviews,setR]=useState([])
 const load=()=>db.from('reviews').select('*').eq('ebook_id',b.id).then(({data})=>setR(data||[]))
 useEffect(()=>{load()},[b.id])
 async function download(){const{data,error}=await db.storage.from('books').createSignedUrl(b.pdf_path,60,{download:true});error?setMsg(error.message):location.assign(data.signedUrl)}
 async function review(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target))
  const{error}=await db.from('reviews').upsert({...f,ebook_id:b.id,user_id:user.id});setMsg(error?error.message:'Review saved.');load()}
 return <div className="space-y-3">{b.pdf_public&&b.pdf_path&&<button className="btn mr-3" onClick={download}>Download PDF</button>}{!user?<Link className="btn" to="/login">Log in to save or review</Link>:<div className="flex gap-3">
  <button onClick={async()=>{const{error}=await db.from('wishlist').upsert({ebook_id:b.id,user_id:user.id});setMsg(error?.message||'Added to wishlist.')}}>Add to wishlist</button></div>}
  <p role="status">{msg}</p><h2 className="font-serif text-xl">Reviews</h2>{!reviews.length&&<p>No reviews yet.</p>}{reviews.map(r=><p key={r.user_id}>{r.rating}/5 {r.comment}</p>)}
  {user&&<form onSubmit={review} className="space-y-2"><input className="field" name="rating" type="number" min="1" max="5" placeholder="Rating 1–5" required/><textarea className="field" name="comment" maxLength="2000" placeholder="Your review"/><button className="btn">Save review</button></form>}</div>}
