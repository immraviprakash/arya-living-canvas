export default function sitemap(){
 const site=process.env.SITE_URL?.replace(/\/+$/,'')
 return site?[{url:site+'/'}]:[]
}
