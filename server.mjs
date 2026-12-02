import http from 'node:http';
import { readFile, mkdir, writeFile, rename, copyFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { timingSafeEqual } from 'node:crypto';
const root=dirname(fileURLToPath(import.meta.url));
const data=resolve(process.env.DATA_DIR || resolve(root,'data'));
const host=process.env.HOST || '127.0.0.1';
const port=Number(process.env.PORT || 8080);
const password=process.env.APP_PASSWORD;
if(host!=='127.0.0.1' && !password) throw Error('APP_PASSWORD required for non-loopback binding');
await mkdir(data,{recursive:true,mode:0o700});
const file=resolve(data,'life.json');
let queue=Promise.resolve();
const assets={'/':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8']};
const valid=s=>s && Array.isArray(s.activities) && s.activities.length===15 && s.activities.every(a=>typeof a.name==='string'&&a.name.length<=200&&Array.isArray(a.minutes)&&a.minutes.length===7&&a.minutes.every(n=>Number.isInteger(n)&&n>=0&&n<=1440)) && Array.isArray(s.notes)&&s.notes.length===5&&s.notes.every(a=>Array.isArray(a)&&a.length===6&&a.every(t=>typeof t==='string'&&t.length<=50000));
const authed=req=>{if(!password)return true;const expected=Buffer.from('Basic '+Buffer.from('jaidev:'+password).toString('base64'));const actual=Buffer.from(req.headers.authorization||'');return actual.length===expected.length&&timingSafeEqual(actual,expected);};
http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store'); res.setHeader('X-Content-Type-Options','nosniff'); res.setHeader('X-Frame-Options','DENY'); res.setHeader('Referrer-Policy','no-referrer'); res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  const send=(status,body,type='application/json; charset=utf-8')=>{res.writeHead(status,{'Content-Type':type});res.end(body)};
  try {
    const path=new URL(req.url,'http://localhost').pathname;
    if(req.method==='GET'&&assets[path]){const [name,type]=assets[path];return send(200,await readFile(resolve(root,'public',name)),type);}
    if(path==='/api/life'&&!authed(req)){res.setHeader('WWW-Authenticate','Basic realm="MRT Companion", charset="UTF-8"');return send(401,'Unauthorized','text/plain');}
    if(path==='/api/life'&&req.method==='GET'){await queue;try{return send(200,await readFile(file));}catch(e){if(e.code==='ENOENT')return send(200,'null');throw e;}}
    if(path==='/api/life'&&req.method==='PUT'){
      if(req.headers['sec-fetch-site']==='cross-site'||!req.headers['content-type']?.startsWith('application/json'))return send(403,'{}');
      let chunks=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>2_000_000)return send(413,'{}');chunks.push(chunk);}
      let state;try{state=JSON.parse(Buffer.concat(chunks));}catch{return send(400,'{}');}if(!valid(state))return send(400,'{}');
      const job=queue.then(async()=>{try{await copyFile(file,file+'.bak');}catch(e){if(e.code!=='ENOENT')throw e;}await writeFile(file+'.tmp',JSON.stringify(state,null,2),{mode:0o600});await rename(file+'.tmp',file);});queue=job.catch(()=>{});await job;return send(200,'{"ok":true}');
    }
    send(404,'{}');
  }catch(e){console.error(e.message);send(500,'{"error":"Storage error"}');}
}).listen(port,host,()=>console.log(`MRT Companion: http://${host}:${port}`));
