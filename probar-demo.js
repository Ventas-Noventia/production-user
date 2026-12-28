const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const types={'.woff2':'font/woff2','.ttf':'font/ttf','.webp':'image/webp','.html':'text/html','.css':'text/css','.js':'text/javascript'}
http.createServer((req,res)=>{
 let name=req.url.split('?')[0].slice(1)||'index.html'
 const type=types[path.extname(name)]
 if(!/^(?:(?:webfonts|css)\/)?[a-z0-9-]+(?:\.min)?\.(js|html|css|woff2|ttf|webp)$/.test(name)||!type){res.writeHead(404);return res.end()}
 const target=name==='config.js'?path.join(__dirname,'demo.js'):path.join(__dirname,'public',name)
 fs.readFile(target,(err,buf)=>{
  if(err){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'})
  res.end(buf)
 })
}).listen(8188,'127.0.0.1',()=>console.log('Demo local con datos ficticios en http://127.0.0.1:8188'))
