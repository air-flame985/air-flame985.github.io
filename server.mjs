import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const port = Number(process.env.PORT || 5173);
http.createServer(async(req,res)=>{
  try {
    const route=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const relative=route==='/'?'index.html':route.replace(/^\/+/, '');
    if(!['index.html','scene.css','personal.html','personal.css','personal.js','site-media/personal/atlas.js','projects.html','projects.css','projects.js','style.css','scene.js','navigation-motion.js','blog-passage.js'].includes(relative)&&!/^site-media\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:svg|png|jpg)$/.test(relative)){res.writeHead(404).end();return;}
    const body=await readFile(path.join(root,relative));
    res.writeHead(200,{'Content-Type':mime[path.extname(relative)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(body);
  } catch {res.writeHead(404).end();}
}).listen(port,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:' + port));
