import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const root = path.dirname(new URL(import.meta.url).pathname);
// NotoSansSC (OFL) for the Chinese lettering: pass its path as FONT=...
const font=process.env.FONT;
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
http.createServer((q,s)=>{
  const u=new URL(q.url,'http://x');
  if(q.method==='POST'&&u.pathname==='/save'){const n=path.basename(u.searchParams.get('name'));const c=[];q.on('data',d=>c.push(d));q.on('end',()=>{fs.mkdirSync(root+'/out',{recursive:true});fs.writeFileSync(root+'/out/'+n,Buffer.concat(c));s.end('ok');console.log('saved',n)});return;}
  if(q.method==='POST'&&u.pathname==='/log'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{console.log(b);s.end()});return;}
  if(u.pathname==='/nunito-black.otf') return fs.createReadStream(root+'/../fonts/Nunito-Black.otf').pipe(s);
  if(u.pathname==='/font.woff2'){ if(!font){s.statusCode=404;return s.end();}s.setHeader('content-type','font/woff2');return fs.createReadStream(font).pipe(s);}
  const p=path.join(root,path.normalize(u.pathname)); if(!p.startsWith(root)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){s.statusCode=404;return s.end();}
  s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream'); s.setHeader('cache-control','no-store'); fs.createReadStream(p).pipe(s);
}).listen(4826,'127.0.0.1',()=>console.log('up, font:',font));
