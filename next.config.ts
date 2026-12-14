import type {NextConfig} from 'next'
const config:NextConfig={
 devIndicators:false,
 poweredByHeader:false,
 reactStrictMode:true,
 async headers(){
  return [
   {source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'}]},
   {source:'/art/:path*',headers:[{key:'Cache-Control',value:'public, max-age=86400, stale-while-revalidate=604800'}]}
  ]
 }
}
export default config
