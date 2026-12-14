import {exhibition} from '../exhibition'
import Experience from '../Experience'
const site=process.env.SITE_URL?.replace(/\/+$/,'')
const description='Explore the creative portfolio of Arya Kambli, a Mumbai-based multimedia artist specializing in branding, publishing, visual design and digital art.'
const personId=site?site+'/#person':'#person'
const schema={
 '@context':'https://schema.org',
 '@graph':[
  {
   '@type':'ProfilePage',
   '@id':site?site+'/#profile':'#profile',
   name:'Arya — The Living Canvas',
   description,
   inLanguage:'en',
   mainEntity:{'@id':personId},
   ...(site?{
    url:site+'/',
    primaryImageOfPage:{'@type':'ImageObject',url:site+'/share.jpg',width:1200,height:630}
   }:{})
  },
  {
   '@type':'Person',
   '@id':personId,
   name:'Arya Kambli',
   jobTitle:'Multimedia Artist',
   homeLocation:{'@type':'Place',name:'Mumbai, India'},
   knowsAbout:['Branding','Visual Design','Digital Art','Graphic Design','Packaging Design','Character Design'],
   sameAs:['https://www.instagram.com/who_is_arya._/'],
   ...(site?{url:site+'/',image:site+'/share.jpg'}:{})
  },
  {
   '@type':'CreativeWork',
   '@id':site?site+'/#portfolio':'#portfolio',
   name:'Arya — The Living Canvas',
   description,
   inLanguage:'en',
   dateCreated:'2026',
   creator:{'@id':personId},
   about:{'@id':personId},
   ...(site?{url:site+'/',image:site+'/share.jpg'}:{})
  }
 ]
}
export default function Portfolio(){
 return <>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
  <Experience/>
  <div dangerouslySetInnerHTML={{__html:exhibition()}}/>
 </>
}
