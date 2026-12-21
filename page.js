"use client";
import {useEffect,useState} from "react";
import {doc,getDoc} from "firebase/firestore";
import {db} from "../../../lib/firebase";
import {useParams} from "next/navigation";
export default function Detail(){const {id}=useParams();const [x,X]=useState(null),[done,D]=useState(false);
useEffect(()=>{getDoc(doc(db,"opportunities",id)).then(s=>{if(s.exists()&&s.data().status==="published")X(s.data())}).catch(()=>{}).finally(()=>D(true))},[id]);
return <main className="section"><a href="/">← الرئيسية</a>{x?<article className="detail">{x.image&&<img src={x.image} alt=""/>}<h1>{x.title}</h1><p>{x.description}</p><p>الدولة: {x.country}</p><p>آخر موعد: {x.deadline}</p><p>التمويل: {x.funding}</p>{/^https?:\/\//i.test(x.link||"")&&<a className="action" href={x.link} target="_blank" rel="noopener noreferrer">التقديم الرسمي</a>}</article>:<p>{done?"الفرصة غير متاحة":"جاري التحميل..."}</p>}</main>}
