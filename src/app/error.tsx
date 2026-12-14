'use client'
export default function ErrorView({reset}:{reset:()=>void}){
 return <main className="stage"><h1>Arya Kambli</h1><button onClick={reset}>Try again</button><a href="/portfolio.pdf">Open portfolio PDF</a></main>
}
