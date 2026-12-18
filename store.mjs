import { neon } from '@neondatabase/serverless';
export function createStore(){
 const sql=neon(process.env.DATABASE_URL);
 return {
  list(prayers,before){
   if(prayers)return sql`SELECT seq, day, name, body FROM prayers WHERE seq < ${before} ORDER BY seq DESC LIMIT 21`;
   return sql`SELECT seq, day, body FROM reflections WHERE seq < ${before} ORDER BY seq DESC LIMIT 21`;
  },
  addReflection(id,day,body){
   return sql`INSERT INTO reflections(id,day,body) VALUES(${id},${day},${body}) ON CONFLICT(id) DO NOTHING`;
  },
  addPrayer(id,day,name,body){
   return sql`INSERT INTO prayers(id,day,name,body) VALUES(${id},${day},${name},${body}) ON CONFLICT(id) DO NOTHING`;
  }
 };
}
