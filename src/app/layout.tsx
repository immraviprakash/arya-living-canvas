import type {Metadata,Viewport} from 'next'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import './globals.css'
import './rooms.css'
import './continuous.css'
import './campaign.css'
import './opening.css'
const title='Arya — The Living Canvas'
const description='Explore the creative portfolio of Arya Kambli, a Mumbai-based multimedia artist specializing in branding, publishing, visual design and digital art.'
const socialDescription='Arya Kambli. Multimedia Artist — Branding, Visual Design & Digital Art.'
const imageAlt='Arya — The Living Canvas — Arya Kambli, Multimedia Artist'
const site=process.env.SITE_URL?.replace(/\/+$/,'')
export const viewport:Viewport={
 themeColor:'#090909'
}
export const metadata:Metadata={
 title,description,
 ...(site?{
  metadataBase:new URL(site),
  alternates:{canonical:'/'},
  openGraph:{
   title,
   description:socialDescription,
   url:'/',
   siteName:'Arya Kambli',
   type:'website',
   locale:'en_IN',
   images:[{url:'/share.jpg',width:1200,height:630,type:'image/jpeg',alt:imageAlt}]
  },
  twitter:{
   card:'summary_large_image',
   title,
   description:socialDescription,
   images:[{url:'/share.jpg',width:1200,height:630,alt:imageAlt}]
  }
 }:{robots:{index:false,follow:false}})
}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><body>{children}</body></html>
}
