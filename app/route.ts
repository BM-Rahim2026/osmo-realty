import { readFile } from 'node:fs/promises'
export async function GET(){
 const html=await readFile(process.cwd()+'/public/home.html','utf8')
 return new Response(html.replace('data-connected="false"', 'data-connected="'+Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY)+'"'),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}})
}
