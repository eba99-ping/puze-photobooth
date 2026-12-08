const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const video=$('#video'), placeholder=$('#cameraPlaceholder'), status=$('#camStatus');
let stream=null,facing='user',shots=[],style='korean',frameColor='#f7cbd8',filter='none',layout='strip',stickers=[];
const filters={none:'none',mono:'grayscale(1)',warm:'sepia(.25) saturate(1.25)',film:'sepia(.35) contrast(1.12) saturate(.8)',fade:'contrast(.85) brightness(1.1) saturate(.75)'};
async function startCamera(){
  try{
    if(stream)stream.getTracks().forEach(t=>t.stop());
    stream=await navigator.mediaDevices.getUserMedia({
      audio:false,
      video:{facingMode:{ideal:facing},width:{ideal:1920},height:{ideal:1080}}
    });
    video.srcObject=stream;video.muted=true;video.autoplay=true;video.playsInline=true;
    video.style.display='block';placeholder.style.display='none';
    await video.play();status.textContent='CAMERA LIVE';
  }catch(e){
    if(stream)stream.getTracks().forEach(t=>t.stop());
    stream=null;video.srcObject=null;video.style.display='none';
    placeholder.style.display='flex';status.textContent='CAMERA ERROR';
    alert('Камер ассангүй. Safari-ийн Camera permission болон HTTPS холболтоо шалгаад дахин оролдоно уу.');
  }
}
$('#startCamera').onclick=startCamera;
$('#flipBtn').onclick=()=>{facing=facing==='user'?'environment':'user';if(stream)startCamera()};
function updateCount(){$('#shotCount').textContent=`${shots.length} / ${layout==='six'?6:layout==='duo'?2:4}`;renderThumbs();renderPreview()}
function takeShot(){
  if(!stream||!video.videoWidth){alert('Эхлээд камераа асаана уу.');return}
  const vw=video.videoWidth,vh=video.videoHeight,targetRatio=3/4;
  let cropW=vw,cropH=vh;
  if(vw/vh>targetRatio)cropW=vh*targetRatio;else cropH=vw/targetRatio;
  const sx=(vw-cropW)/2,sy=(vh-cropH)/2;
  const c=document.createElement('canvas');c.width=900;c.height=1200;
  const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.translate(c.width,0);ctx.scale(-1,1);
  ctx.drawImage(video,sx,sy,cropW,cropH,0,0,c.width,c.height);
  shots.push(c.toDataURL('image/jpeg',.94));
  const max=layout==='six'?6:layout==='duo'?2:4;
  if(shots.length>max)shots=shots.slice(-max);
  updateCount();
}
async function capture(){let n=Number($('#timer').value);const cd=$('#countdown');if(n){for(let i=n;i>0;i--){cd.textContent=i;await new Promise(r=>setTimeout(r,1000))}cd.textContent=''}takeShot()}
$('#captureBtn').onclick=capture;
$('#captureSet').onclick=async()=>{const max=layout==='six'?6:layout==='duo'?2:4;for(let i=0;i<max;i++){await capture();if(i<max-1)await new Promise(r=>setTimeout(r,650))}};
function renderThumbs(){const max=4;$('#thumbs').innerHTML=Array.from({length:max},(_,i)=>shots[i]?'<img src="'+shots[i]+'" alt="Shot '+(i+1)+'">':'<div class="thumb-empty">0'+(i+1)+'</div>').join('')}
function renderPreview(){const frame=$('#printFrame'),photos=$('#printPhotos');frame.style.background=frameColor;frame.style.color=['#222229','#29232a'].includes(frameColor)?'#fff':'#29232a';frame.className='print-frame '+style;frame.dataset.layout=layout;const max=layout==='six'?6:layout==='duo'?2:4;photos.style.gridTemplateColumns=layout==='grid'?'1fr 1fr':'1fr';photos.style.gridAutoRows='min-content';photos.style.alignItems='start';photos.style.alignContent='start';photos.innerHTML=Array.from({length:max},(_,i)=>'<div class="photo-slot">'+(shots[i]?'<img src="'+shots[i]+'" style="filter:'+filters[filter]+'">':'0'+(i+1))+'</div>').join('');photos.querySelectorAll('.photo-slot').forEach(el=>{el.style.setProperty('height','auto','important');el.style.setProperty('min-height','0','important');el.style.aspectRatio='3 / 4';el.style.alignSelf='start';el.style.width='100%';const img=el.querySelector('img');if(img){img.style.width='100%';img.style.height='auto';img.style.aspectRatio='3 / 4';img.style.display='block';img.style.objectFit='contain';img.style.objectPosition='center';}});$('#printCaption').textContent=$('#caption').value||' ';$('#printStickers').textContent=stickers.join(' ');$('#printStickers').style.color=['#222229','#29232a'].includes(frameColor)?'#f6c7d6':'#9d536d'}
$$('.style-card').forEach(b=>b.onclick=()=>{$$('.style-card').forEach(x=>x.classList.remove('active'));b.classList.add('active');style=b.dataset.style;renderPreview()});
$$('.swatch').forEach(b=>b.onclick=()=>setColor(b.dataset.color,b));
function setColor(c,el){frameColor=c;$$('.swatch').forEach(x=>x.classList.remove('selected'));if(el)el.classList.add('selected');renderPreview()}
$('#customColor').oninput=e=>setColor(e.target.value);
$$('.filter-chip').forEach(b=>b.onclick=()=>{$$('.filter-chip').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.filter;renderPreview()});
$$('.sticker').forEach(b=>b.onclick=()=>{stickers.push(b.dataset.sticker);if(stickers.length>5)stickers.shift();renderPreview()});
$('#caption').oninput=renderPreview;
$$('.layout-btn').forEach(b=>b.onclick=()=>{$$('.layout-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');layout=b.dataset.layout;shots=[];updateCount()});
$('#resetBtn').onclick=()=>{shots=[];stickers=[];filter='none';layout='strip';style='korean';frameColor='#f7cbd8';$('#caption').value='PUZE MOMENTS';$$('.style-card').forEach(x=>x.classList.toggle('active',x.dataset.style==='korean'));$$('.filter-chip').forEach(x=>x.classList.toggle('active',x.dataset.filter==='none'));$$('.layout-btn').forEach(x=>x.classList.toggle('active',x.dataset.layout==='strip'));$$('.swatch').forEach(x=>x.classList.toggle('selected',x.dataset.color===frameColor));updateCount()};
function loadImage(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src})}
$('#downloadBtn').onclick=async()=>{if(!shots.length){alert('Эхлээд зураг аваарай.');return}const max=layout==='six'?6:layout==='duo'?2:4,grid=layout==='grid',w=grid?900:600,pad=42,gap=18,cols=grid?2:1,rows=grid?2:max,photoW=grid?(w-pad*2-gap)/2:w-pad*2,photoH=photoW*4/3;const c=document.createElement('canvas');c.width=w;c.height=pad*2+rows*photoH+(rows-1)*gap+135;const x=c.getContext('2d');x.fillStyle=frameColor;x.fillRect(0,0,c.width,c.height);for(let i=0;i<max;i++){const col=grid?i%2:0,row=grid?Math.floor(i/2):i,xx=pad+col*((w-pad*2-gap)/2+gap),yy=pad+row*(photoH+gap),ww=grid?(w-pad*2-gap)/2:w-pad*2;if(shots[i]){const im=await loadImage(shots[i]);const scale=Math.max(ww/im.width,photoH/im.height),sw=ww/scale,sh=photoH/scale,sx=(im.width-sw)/2,sy=(im.height-sh)/2;x.save();x.filter=filters[filter];x.drawImage(im,sx,sy,sw,sh,xx,yy,ww,photoH);x.restore()}else{x.fillStyle='#d7d3d4';x.fillRect(xx,yy,ww,photoH)}}x.fillStyle=['#222229','#29232a'].includes(frameColor)?'#fff':'#29232a';x.textAlign='center';x.font='italic 34px Georgia';x.fillText($('#caption').value||' ',w/2,c.height-82);x.font='16px monospace';x.fillText('PUZE  •  PHOTO BOOTH',w/2,c.height-42);x.textAlign='right';x.font='35px sans-serif';x.fillText(stickers.join(' '),w-pad,c.height-130);const a=document.createElement('a');a.download='puze-photo-strip.png';a.href=c.toDataURL('image/png');a.click()};
renderThumbs();renderPreview();
if('serviceWorker'in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});