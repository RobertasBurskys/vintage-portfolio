"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Upload } from "tus-js-client";
type C = {id:string;title:string;slug:string;description:string|null;is_published:boolean;sort_order:number};
type I = {id:string;title:string;slug:string;collection_id:string;is_published:boolean;is_featured:boolean;main_image:string|null;images?:string[];collections?:{title:string}|null};

function getResumableUploadEndpoint() {
  return new URL("/api/storage-upload", window.location.origin).toString();
}

export function AdminDashboard({email,collections:initialC,items:initialI}:{email:string;collections:C[];items:I[]}) {
  const [collections,setCollections]=useState(initialC); const [items,setItems]=useState(initialI);
  const [tab,setTab]=useState<"items"|"collections">("items"); const [message,setMessage]=useState("");
  const [editingC,setEditingC]=useState<C|null>(null); const [editingI,setEditingI]=useState<I|null>(null);
  const [busy,setBusy]=useState(false); const supabase=createClient(); const router=useRouter();
  async function signOut(){await supabase.auth.signOut();router.refresh();}
  async function uploadImage(file:File) {
    const extensions:Record<string,string>={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/avif":"avif"};
    const extension=extensions[file.type];
    if(!extension)throw new Error("Choose a JPEG, PNG, WebP, or AVIF image.");
    if(file.size>15*1024*1024)throw new Error("Images must be 15 MB or smaller.");
    const path=`items/${crypto.randomUUID()}.${extension}`;
    const {data:{session},error:sessionError}=await supabase.auth.getSession();
    if(sessionError)throw new Error(`Unable to verify your admin session: ${sessionError.message}`);
    if(!session)throw new Error("Your admin session has expired. Sign in again before uploading.");

    await new Promise<void>((resolve,reject)=>{
      const upload=new Upload(file,{
        endpoint:getResumableUploadEndpoint(),
        retryDelays:[0,3000,5000,10000,20000],
        headers:{authorization:`Bearer ${session.access_token}`,"x-upsert":"false"},
        uploadDataDuringCreation:true,
        removeFingerprintOnSuccess:true,
        chunkSize:6*1024*1024,
        metadata:{
          bucketName:"collection-images",
          objectName:path,
          contentType:file.type,
          cacheControl:"3600",
        },
        onProgress(bytesUploaded,bytesTotal){
          const progress=Math.round((bytesUploaded/bytesTotal)*100);
          setMessage(`Uploading image (${progress}%)...`);
        },
        onError(error){
          console.error("Supabase resumable image upload failed.",error);
          reject(error);
        },
        onSuccess:()=>resolve(),
      });

      void upload.findPreviousUploads().then((previousUploads)=>{
        if(previousUploads.length)upload.resumeFromPreviousUpload(previousUploads[0]);
        upload.start();
      }).catch(reject);
    }).catch((error:unknown)=>{
      const message=error instanceof Error?error.message:"Unknown upload error";
      const cause=error instanceof Error&&"causingError" in error?error.causingError:undefined;
      if(cause instanceof Error) {
        throw new Error(`Image upload failed: ${message} (${cause.message})`);
      }
      throw new Error(`Image upload failed: ${message}`);
    });

    return supabase.storage.from("collection-images").getPublicUrl(path).data.publicUrl;
  }
  async function saveCollection(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setMessage("");const fd=new FormData(e.currentTarget);
    try {
      const payload={title:String(fd.get("title")),slug:String(fd.get("slug")),description:String(fd.get("description"))||null,cover_image:null,is_published:fd.get("is_published")==="on",sort_order:Number(fd.get("sort_order")||0)};
      const existingId=editingC?.id;
      const result=existingId?await supabase.from("collections").update(payload).eq("id",existingId).select().single():await supabase.from("collections").insert(payload).select().single();
      if(result.error)setMessage(result.error.message);else{setCollections(old=>existingId?old.map(x=>x.id===result.data.id?result.data:x):[...old,result.data]);setEditingC(null);setMessage("Collection saved.");}
    } catch(error) {
      setMessage(error instanceof Error?error.message:"Unable to save collection.");
    } finally {
      setBusy(false);
    }
  }
  async function saveItem(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setMessage("");const fd=new FormData(e.currentTarget);
    try {
      let main_image=editingI?.main_image??null;
      const mainImageFile=fd.get("image_file");
      if(mainImageFile instanceof File&&mainImageFile.size>0)main_image=await uploadImage(mainImageFile);
      const galleryFiles=fd.getAll("gallery_files").filter((value):value is File=>value instanceof File&&value.size>0);
      const gallery_images:string[]=[];
      for(const file of galleryFiles)gallery_images.push(await uploadImage(file));
      const payload={collection_id:String(fd.get("collection_id")),title:String(fd.get("title")),slug:String(fd.get("slug")),description:String(fd.get("description"))||null,year_period:String(fd.get("year_period"))||null,origin:String(fd.get("origin"))||null,material:String(fd.get("material"))||null,dimensions:String(fd.get("dimensions"))||null,main_image,images:[...(editingI?.images||[]),...gallery_images],is_published:fd.get("is_published")==="on",is_featured:fd.get("is_featured")==="on",sort_order:Number(fd.get("sort_order")||0)};
      const existingId=editingI?.id;
      const result=existingId?await supabase.from("items").update(payload).eq("id",existingId).select("*, collections(title)").single():await supabase.from("items").insert(payload).select("*, collections(title)").single();
      if(result.error)setMessage(result.error.message);else{setItems(old=>existingId?old.map(x=>x.id===result.data.id?result.data:x):[result.data,...old]);setEditingI(null);setMessage("Item saved.");}
    } catch(error) {
      setMessage(error instanceof Error?error.message:"Unable to save object.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(table:"items"|"collections",id:string){if(!confirm("Permanently delete this record?"))return;const {error}=await supabase.from(table).delete().eq("id",id);if(error)setMessage(error.message);else{if(table==="items")setItems(x=>x.filter(y=>y.id!==id));else setCollections(x=>x.filter(y=>y.id!==id));setMessage("Deleted.");}}
  return <main className="admin-shell"><div className="admin-top"><div><p className="eyebrow">LIUSTRA / CONTENT MANAGEMENT</p><h1>Archive desk<span>.</span></h1><p className="admin-email">Signed in as {email}</p></div><button className="button-outline" onClick={signOut}>Sign out</button></div>
    <div className="admin-stats"><div><strong>{collections.length}</strong><span>Collections</span></div><div><strong>{items.length}</strong><span>Objects</span></div><div><strong>{items.filter(x=>x.is_published).length}</strong><span>Published objects</span></div></div>
    <div className="admin-tabs"><button className={tab==="items"?"active":""} onClick={()=>{setTab("items");setMessage("");}}>Objects</button><button className={tab==="collections"?"active":""} onClick={()=>{setTab("collections");setMessage("");}}>Collections</button></div>
    {message&&<p className="admin-message">{message}</p>}
    {tab==="collections"? <div className="admin-columns"><section className="admin-list"><div className="admin-list-head"><h2>Collections</h2><button className="button-dark small" onClick={()=>setEditingC({id:"",title:"",slug:"",description:"",is_published:false,sort_order:0})}>+ New collection</button></div>
      {collections.map(c=><div className="admin-row" key={c.id}><div><b>{c.title}</b><small>/{c.slug} · {c.is_published?"Published":"Draft"}</small></div><button onClick={()=>setEditingC(c)}>Edit</button><button onClick={()=>remove("collections",c.id)}>Delete</button></div>)}</section>
      {editingC&&<form className="admin-editor" onSubmit={saveCollection}><h2>{editingC.id?"Edit":"New"} collection</h2><label>Title<input name="title" defaultValue={editingC.title} required/></label><label>URL slug<input name="slug" defaultValue={editingC.slug} required pattern="[a-z0-9]+(-[a-z0-9]+)*"/></label><label>Description<textarea name="description" defaultValue={editingC.description||""}/></label><label>Sort order<input name="sort_order" type="number" defaultValue={editingC.sort_order}/></label><label className="check"><input name="is_published" type="checkbox" defaultChecked={editingC.is_published}/> Published</label><button className="button-dark" disabled={busy}>Save collection</button><button type="button" className="button-outline" onClick={()=>setEditingC(null)}>Cancel</button></form>}</div>
    : <div className="admin-columns"><section className="admin-list"><div className="admin-list-head"><h2>Objects</h2><button className="button-dark small" onClick={()=>setEditingI({id:"",title:"",slug:"",collection_id:collections[0]?.id||"",is_published:false,is_featured:false,main_image:""})}>+ New object</button></div>
      {items.map(i=><div className="admin-row" key={i.id}>{i.main_image&&<img src={i.main_image} alt=""/>}<div><b>{i.title}</b><small>{i.collections?.title||"Collection"} · {i.is_published?"Published":"Draft"}{i.is_featured?" · Featured":""}</small></div><button onClick={()=>setEditingI(i)}>Edit</button><button onClick={()=>remove("items",i.id)}>Delete</button></div>)}</section>
      {editingI&&<form className="admin-editor" onSubmit={saveItem}><h2>{editingI.id?"Edit":"New"} object</h2><label>Collection<select name="collection_id" defaultValue={editingI.collection_id} required>{collections.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label><label>Title<input name="title" defaultValue={editingI.title} required/></label><label>URL slug<input name="slug" defaultValue={editingI.slug} required pattern="[a-z0-9]+(-[a-z0-9]+)*"/></label><label>Description<textarea name="description" rows={5}/></label><label>Period / year<input name="year_period" placeholder="e.g. Late 19th century"/></label><label>Origin<input name="origin" placeholder="e.g. France"/></label><label>Material<input name="material" placeholder="e.g. Walnut, brass"/></label><label>Dimensions<input name="dimensions" placeholder="e.g. 42 × 30 × 18 cm"/></label><label>Main image upload (max 15 MB)<input type="file" name="image_file" accept="image/jpeg,image/png,image/webp,image/avif"/></label><label>Additional gallery images (max 15 MB each)<input type="file" name="gallery_files" accept="image/jpeg,image/png,image/webp,image/avif" multiple/></label><label>Sort order<input name="sort_order" type="number" defaultValue={0}/></label><label className="check"><input name="is_published" type="checkbox" defaultChecked={editingI.is_published}/> Published</label><label className="check"><input name="is_featured" type="checkbox" defaultChecked={editingI.is_featured}/> Feature on homepage</label><button className="button-dark" disabled={busy}>Save object</button><button type="button" className="button-outline" onClick={()=>setEditingI(null)}>Cancel</button></form>}</div>}
  </main>;
}
