const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const types={'.woff2':'font/woff2','.ttf':'font/ttf','.webp':'image/webp','.html':'text/html','.css':'text/css','.js':'text/javascript'}
http.createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(1)||'index.html'
 const type=types[path.extname(name)]
 if(!/^(?:(?:webfonts|css)\/)?[a-z0-9-]+(?:\.min)?\.(js|html|css|woff2|ttf|webp)$/.test(name)||!type){res.writeHead(404);return res.end()}
 fs.readFile(path.join(__dirname,'public',name),(err,buf)=>{
  if(err){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'})
  res.end(buf)
 })
}).listen(8189,'127.0.0.1',()=>console.log('Noventia · Firebase real · http://127.0.0.1:8189'))
