// Shared Little Fight client signature. Legacy owns its analytics controls separately.
const signature = `<a class="lfc" href="https://littlefightnyc.com/case-studies/legacy-music-group/"><span class="sr-only">Cared For By LittleFightNYC.com. View case study for Legacy Music Group</span><span class="lfc-mark"><img class="lfc-motion" src="/lf-steam.gif" width="40" height="40" loading="lazy" alt=""><img class="lfc-still" src="/lf-steam.png" width="40" height="40" loading="lazy" alt=""></span><span class="lfc-lockup"><span class="lfc-caption" aria-hidden="true"><span class="lfc-by">Cared For By</span><span class="lfc-destination">View case study</span></span><strong class="lfc-wave" aria-hidden="true"><span style="--i:0">L</span><span style="--i:1">i</span><span style="--i:2">t</span><span style="--i:3">t</span><span style="--i:4">l</span><span style="--i:5">e</span><span style="--i:6">F</span><span style="--i:7">i</span><span style="--i:8">g</span><span style="--i:9">h</span><span style="--i:10">t</span><span style="--i:11">N</span><span style="--i:12">Y</span><span style="--i:13">C</span><span style="--i:14">.</span><span style="--i:15">c</span><span style="--i:16">o</span><span style="--i:17">m</span></strong></span></a>`
const styles = `
@font-face {
  font-family: LFBarlow;
  src: url(/fonts/lf-barlow.woff2) format("woff2");
  font-weight: 700;
  font-display: swap;
}
.lfc { display: inline-flex; align-items: center; gap: 7px; min-height: 44px; color: inherit; text-decoration: none; border-radius: 8px; }
.lfc-mark {display:block; width:40px; height:40px; border-radius:50%; overflow:hidden; flex:none}
.lfc-mark img {width:100%;height:100%}
.lfc-mark .lfc-still {display:none}
.lfc-lockup { display: grid; gap: 1px; }
.lfc-caption { display: grid; color: var(--quiet); line-height: 1.1; }
.lfc-caption > span { grid-area: 1 / 1; transition: opacity .18s ease; }
.lfc-destination { opacity: 0; }
.lfc:focus-visible .lfc-by { opacity: 0; }
.lfc:focus-visible .lfc-destination { opacity: 1; }
@media (hover: hover) {
  .lfc:hover .lfc-by { opacity: 0; }
  .lfc:hover .lfc-destination { opacity: 1; }
}
.lfc-wave { font: 700 16px/1 LFBarlow, system-ui, sans-serif; letter-spacing: -.035em; }
.lfc:hover strong { text-decoration: underline; text-underline-offset: 5px; text-decoration-color: #f97316; }
.lfc-wave { display: inline-flex; }
.lfc-wave span {
  display: inline-block;
  animation: lfc-ripple 4s ease-in-out infinite;
  animation-delay: calc(var(--i) * 85ms - 1.6s);
}
@keyframes lfc-ripple {
  0%,65%,100% { transform: translateY(0); }
  31% { transform: translateY(-1px); }
}
.lfc { --quiet:currentColor; text-transform:none; letter-spacing:normal; }
.lfc-caption { font-size:16px; }
html[data-motion-paused] .lfc .lfc-wave span{animation:none!important}
html[data-motion-paused] .lfc-motion {display:none}
html[data-motion-paused] .lfc-still {display:block}
@media (prefers-reduced-motion:reduce){
 .lfc-mark .lfc-motion {display:none}
 .lfc-mark .lfc-still {display:block}
 .lfc .lfc-wave span{animation:none!important}
 .lfc-caption > span{transition:none}
}
`
export default function LifiCredit() {
  return <><style>{styles}</style><span dangerouslySetInnerHTML={{ __html: signature }} /></>
}
