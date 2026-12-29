export async function compress(file:File):Promise<Blob>{
 if(file.size>10*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG or WebP photo under 10 MB.');
 const bitmap=await createImageBitmap(file);try{const c=document.createElement('canvas');const scale=Math.min(1,640/Math.max(bitmap.width,bitmap.height));c.width=Math.max(1,Math.round(bitmap.width*scale));c.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=c.getContext('2d')!;ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);
 for(const q of [.82,.70,.55,.4]){const b=await new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',q));if(b&&b.size<=120000)return b}throw Error('Photo could not be compressed. Choose a smaller photo.')
 }finally{bitmap.close()}
}
