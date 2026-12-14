export default function robots(){
 const site=process.env.SITE_URL?.replace(/\/+$/,'')
 return site?{rules:{userAgent:'*',allow:'/'},sitemap:site+'/sitemap.xml'}:{rules:{userAgent:'*',disallow:'/'}}
}
