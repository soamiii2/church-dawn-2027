import {createHash,timingSafeEqual} from 'node:crypto';
import site from '../lib/site.mjs';
import {createStore} from '../lib/store.mjs';
function adminAuthorized(header){
 const name=process.env.ADMIN_USERNAME, password=process.env.ADMIN_PASSWORD;
 if(!name||!password||!header?.startsWith('Basic '))return false;
 const hash=value=>createHash('sha256').update(value).digest();
 return timingSafeEqual(hash(Buffer.from(header.slice(6),'base64')),hash(name+':'+password));
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 try{
  const origin='https://'+req.headers.host;
  const query=new URL(req.url,origin).searchParams;
  const path=req.query?.route??query.get('route')??'/';
  if(typeof path!=='string'||!/^\/(?:day\/(?:mon|tue|wed|thu|fri)|prayers\/(?:mon|tue|wed|thu|fri)|admin\/prayers|api\/reflections)?$/.test(path))return res.status(404).end();
  query.delete('route');
  const url=new URL(path,origin);url.search=query.toString();
  const options={method:req.method,headers:{}};
  if(req.method==='POST'){
   if(req.headers.origin!==origin)return res.status(403).end();
   if(!req.headers['content-type']?.startsWith('application/json'))return res.status(415).end();
   options.headers.Origin=origin;
   options.body=typeof req.body==='string'?req.body:JSON.stringify(req.body);
  }else if(req.method!=='GET'&&req.method!=='HEAD')return res.status(405).end();
  const result=await site.fetch(new Request(url,options),{admin:adminAuthorized(req.headers.authorization),store:createStore()});
  for(const [key,value] of result.headers)res.setHeader(key,value);
  res.status(result.status).end(req.method==='HEAD'?undefined:await result.text());
 }catch{
  res.status(503).send('서비스 연결을 확인하고 있습니다. 잠시 후 다시 시도해주세요.');
 }
}
