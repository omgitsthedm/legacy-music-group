import { useEffect, useRef } from 'react'

/** Black vinyl and a warm gold label echo the source film without its retired logo. */
export default function AnalogDeck() {
  const ref=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    let disposed=false,cleanup:(()=>void)|undefined
    void Promise.all([import('../lib/analog-deck'),document.fonts.ready]).then(([{mountAnalogDeck}])=>{
      if(!disposed&&ref.current)cleanup=mountAnalogDeck(ref.current)
    }).catch(()=>{if(ref.current)ref.current.dataset.render='fallback'})
    return ()=>{disposed=true;cleanup?.()}
  },[])
  return <div ref={ref} className="analog-deck" role="img" aria-label="A black vinyl record with a warm gold Legacy Music Group label, inspired by the studio’s brand film.">
    <svg className="analog-fallback" viewBox="0 0 640 640" aria-hidden="true"><defs><radialGradient id="vinyl-light"><stop stopColor="#151410"/><stop offset=".5" stopColor="#22201b"/><stop offset="1" stopColor="#080807"/></radialGradient></defs><circle cx="320" cy="320" r="290" fill="url(#vinyl-light)" stroke="#444039"/>{Array.from({length:56},(_,n)=><circle key={n} cx="320" cy="320" r={110+n*3} fill="none" stroke="#8f8368" opacity=".16" strokeWidth=".6"/>)}<circle cx="320" cy="320" r="100" fill="#bd8b48"/><circle cx="320" cy="320" r="92" fill="none" stroke="#704e2c" strokeWidth=".8"/><text x="320" y="308" fill="#21170e" fontFamily="Georgia,serif" fontSize="31" textAnchor="middle" letterSpacing="2">LEGACY</text><text x="320" y="332" fill="#21170e" fontFamily="sans-serif" fontSize="10" textAnchor="middle" letterSpacing="3">MUSIC GROUP</text><circle cx="320" cy="320" r="5" fill="#0b0a08"/></svg>
  </div>
}
