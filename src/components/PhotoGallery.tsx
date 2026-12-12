import { useState } from "react";
export default function PhotoGallery({photos,title,onChange}:{photos:string[];title:string;onChange:(photos:string[])=>void}){
 const [busy,setBusy]=useState(false);
 async function upload(file:File|undefined,index?:number){
 if(!file)return;setBusy(true);
 try{const bitmap=await createImageBitmap(file);const scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext("2d");if(!ctx)throw new Error("לא ניתן לעבד תמונה");ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const photo=canvas.toDataURL("image/jpeg",0.78);onChange(index===undefined?[...photos,photo]:photos.map((p,i)=>i===index?photo:p));}catch{alert("לא ניתן לקרוא את התמונה");}finally{setBusy(false);}
 }
 return <fieldset disabled={busy} style={{border:0,padding:0,minWidth:0}}><div className="photo-grid">{photos.map((p,i)=><div key={i}><img src={p} alt={`${title} ${i+1}`}/><label className="photo-upload">החלפה<input type="file" accept="image/*" onChange={e=>{void upload(e.target.files?.[0],i);e.target.value="";}}/></label><button className="secondary-button" onClick={()=>{if(confirm("למחוק תמונה?"))onChange(photos.filter((_,j)=>j!==i));}}>מחיקה</button></div>)}</div><label className="photo-upload">{busy?"מעבד תמונה...":"הוספת תמונה"}<input type="file" accept="image/*" onChange={e=>{void upload(e.target.files?.[0]);e.target.value="";}}/></label></fieldset>
}
