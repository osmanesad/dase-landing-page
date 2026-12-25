/* Technical resizing/format conversion only; original artwork is retained.
   DASE_PLAYWRIGHT_PATH=... node tests/review-book-covers.cjs
   Output stays in the audit folder until the covers are visually reviewed. */
const {chromium} = require(process.env.DASE_PLAYWRIGHT_PATH || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
(async()=>{
  const root=path.resolve(__dirname,'..'), folder=path.join(root,'.audit-tools/cache/cover-review');
  const manifest=JSON.parse(fs.readFileSync(path.join(folder,'manifest.json'),'utf8'));
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const page=await browser.newPage({viewport:{width:1200,height:1000}});
  const processed=[];
  for(const record of manifest) {
    const bytes=fs.readFileSync(path.join(folder,record.isbn+'.img'));
    try {
      const image=await page.evaluate(async data=>{
        const img=new Image();img.src='data:image/jpeg;base64,'+data;await img.decode();
        if(img.naturalWidth<80||img.naturalHeight<100)throw Error('Placeholder-sized image');
        const scale=Math.min(1,720/img.naturalHeight,600/img.naturalWidth);
        const canvas=document.createElement('canvas');canvas.width=Math.round(img.naturalWidth*scale);canvas.height=Math.round(img.naturalHeight*scale);
        canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
        return {data:canvas.toDataURL('image/webp',.86).split(',')[1],width:canvas.width,height:canvas.height};
      },bytes.toString('base64'));
      fs.writeFileSync(path.join(folder,record.isbn+'.webp'),Buffer.from(image.data,'base64'));
      processed.push({...record,...image});
    } catch(e) { console.log(record.isbn,e.message); }
  }
  await page.setContent('<style>body{font:14px Arial;background:#f2efe7;display:grid;grid-template-columns:repeat(5,1fr);gap:20px}figure{margin:0;padding:10px}img{width:100%;height:220px;object-fit:contain}figcaption{padding:10px}</style>'+processed.map(b=>`<figure><img src="data:image/webp;base64,${b.data}"><figcaption>${b.isbn}<br>${b.width} × ${b.height}</figcaption></figure>`).join(''));
  await page.screenshot({path:path.join(folder,'review.png'),fullPage:true});
  fs.writeFileSync(path.join(folder,'processed.json'),JSON.stringify(processed.map(({data,...b})=>b),null,2));
  await browser.close();console.log('Review sheet:',path.join(folder,'review.png'));
})().catch(e=>{console.error(e);process.exit(1);});
