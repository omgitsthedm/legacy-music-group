import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { onMotionChange, reducedMotion } from './motion'

/** The black record and amber label from Legacy's brand film, rendered as brand art. */
export function mountAnalogDeck(host: HTMLElement) {
  let renderer:THREE.WebGLRenderer
  try { renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'}) }
  catch { host.dataset.render='fallback';return ()=>{} }
  renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.25:1.7))
  renderer.outputColorSpace=THREE.SRGBColorSpace
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92
  renderer.domElement.setAttribute('aria-hidden','true');renderer.domElement.tabIndex=-1;host.appendChild(renderer.domElement)
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(33,1,.1,60)
  const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),environment=pmrem.fromScene(room,.04)
  scene.environment=environment.texture;room.dispose();pmrem.dispose()
  scene.add(new THREE.HemisphereLight(0xd2c0a6,0x08060a,.45))
  const key=new THREE.DirectionalLight(0xffd39b,1.7);key.position.set(-4,5,8);scene.add(key)
  const rim=new THREE.DirectionalLight(0x9f8bab,.8);rim.position.set(4,-1,4);scene.add(rim)
  const record=new THREE.Group();scene.add(record)
  const vinyl=new THREE.MeshPhysicalMaterial({color:0x080909,metalness:.12,roughness:.25,clearcoat:.9,clearcoatRoughness:.22,anisotropy:.7,envMapIntensity:.28,specularIntensity:.6})
  const edge=new THREE.MeshStandardMaterial({color:0x10100e,metalness:.4,roughness:.3,envMapIntensity:.35})
  const shape=new THREE.Shape();shape.absarc(0,0,2.7,0,Math.PI*2,false)
  const hole=new THREE.Path();hole.absarc(0,0,.055,0,Math.PI*2,true);shape.holes.push(hole)
  const disc=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.055,steps:1,bevelEnabled:true,bevelSize:.018,bevelThickness:.015,bevelSegments:2,curveSegments:128}),vinyl)
  record.add(disc)
  const rimMesh=new THREE.Mesh(new THREE.TorusGeometry(2.69,.018,8,180),edge);rimMesh.position.z=.02;record.add(rimMesh)
  // One geometry for all concentric grooves; real depth and changing reflection, no video sprite.
  const points:number[]=[]
  for(let n=0;n<108;n++){
    const r=1.01+n*.0144
    for(let s=0;s<128;s++){
      const a=s*Math.PI*2/128,b=(s+1)*Math.PI*2/128
      points.push(Math.cos(a)*r,Math.sin(a)*r,.076,Math.cos(b)*r,Math.sin(b)*r,.076)
    }
  }
  const grooves=new THREE.BufferGeometry();grooves.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
  record.add(new THREE.LineSegments(grooves,new THREE.LineBasicMaterial({color:0xa79d7d,transparent:true,opacity:.065})))
  const labelCanvas=document.createElement('canvas');labelCanvas.width=1024;labelCanvas.height=1024
  const ctx=labelCanvas.getContext('2d')!
  ctx.fillStyle='#bd8b48';ctx.fillRect(0,0,1024,1024)
  // Restrained paper grain keeps the label in the material world of the source film.
  let seed=37
  for(let n=0;n<24000;n++){seed=(seed*16807)%2147483647;const x=seed%1024;seed=(seed*16807)%2147483647;const y=seed%1024;ctx.fillStyle=n%2?'#ffffff0b':'#1b0d0009';ctx.fillRect(x,y,1,1)}
  ctx.strokeStyle='#39240f66';ctx.lineWidth=2;ctx.beginPath();ctx.arc(512,512,467,0,Math.PI*2);ctx.stroke()
  ctx.textAlign='center';ctx.fillStyle='#21170e'
  ctx.font='24px sans-serif';ctx.letterSpacing='8px';ctx.fillText('DEEP ELLUM · DALLAS',512,220)
  ctx.font='112px "DM Serif Display", Georgia';ctx.letterSpacing='2px';ctx.fillText('LEGACY',512,430)
  ctx.font='25px sans-serif';ctx.letterSpacing='9px';ctx.fillText('MUSIC GROUP',512,486)
  ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(250,680);ctx.lineTo(774,680);ctx.stroke()
  ctx.font='23px sans-serif';ctx.letterSpacing='4px';ctx.fillText('MADE TO BE HEARD',512,748)
  const labelTexture=new THREE.CanvasTexture(labelCanvas);labelTexture.colorSpace=THREE.SRGBColorSpace;labelTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  const labelShape=new THREE.Shape();labelShape.absarc(0,0,.94,0,Math.PI*2,false)
  const labelHole=new THREE.Path();labelHole.absarc(0,0,.055,0,Math.PI*2,true);labelShape.holes.push(labelHole)
  const labelGeometry=new THREE.ShapeGeometry(labelShape,96)
  const uv=labelGeometry.getAttribute('uv'),positions=labelGeometry.getAttribute('position')
  for(let i=0;i<uv.count;i++)uv.setXY(i,(positions.getX(i)/1.88)+.5,(positions.getY(i)/1.88)+.5)
  const label=new THREE.Mesh(labelGeometry,new THREE.MeshBasicMaterial({map:labelTexture,toneMapped:false}));label.position.z=.085;record.add(label)
  const centerRing=new THREE.Mesh(new THREE.TorusGeometry(.062,.007,6,48),edge);centerRing.position.z=.086;record.add(centerRing)
  let raf=0,last=0,spin=-.15,visible=true,disposed=false,paused=reducedMotion(),progress=0,px=0,py=0
  const stage=host.closest<HTMLElement>('.film-hero')
  function paint(){
    record.rotation.set(paused?.03:.03+progress*.27+py*.07,paused?-.37:-.37+progress*.58+px*.13,spin)
    record.position.set(.1-progress*.15,.12-progress*.15,0)
    record.scale.setScalar(1+progress*.1)
    renderer.render(scene,camera);host.dataset.render='webgl';host.dataset.motion=paused?'still':'active';host.dataset.angle=record.rotation.y.toFixed(3)
  }
  function measure(){const r=host.getBoundingClientRect();if(r.width<1||r.height<1)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.position.z=camera.aspect<.8?15.8:12;camera.updateProjectionMatrix();paint()}
  function readScroll(){if(stage){const r=stage.getBoundingClientRect();progress=THREE.MathUtils.clamp(-r.top/Math.max(1,stage.offsetHeight-innerHeight),0,1)}if(paused)paint();else start()}
  function loop(t:number){raf=0;if(disposed||!visible||document.hidden||paused)return;const dt=Math.min((t-last)/1000,.04);last=t;spin-=dt*.10;paint();raf=requestAnimationFrame(loop)}
  function start(){if(!raf&&!disposed&&visible&&!paused&&!document.hidden){last=performance.now();raf=requestAnimationFrame(loop)}}
  const motion=()=>{paused=reducedMotion();cancelAnimationFrame(raf);raf=0;paint();start()}
  const move=(e:PointerEvent)=>{if(paused||e.pointerType==='touch')return;const r=host.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;start()}
  const leave=()=>{px=0;py=0}
  const visibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else start()}
  const observer=new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(!visible){cancelAnimationFrame(raf);raf=0}else{paint();start()}},{rootMargin:'80px'})
  const resize=new ResizeObserver(measure);resize.observe(host);observer.observe(host);const off=onMotionChange(motion)
  host.addEventListener('pointermove',move);host.addEventListener('pointerleave',leave);window.addEventListener('scroll',readScroll,{passive:true});document.addEventListener('visibilitychange',visibility)
  measure();readScroll();start()
  return ()=>{disposed=true;cancelAnimationFrame(raf);observer.disconnect();resize.disconnect();off();host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave);window.removeEventListener('scroll',readScroll);document.removeEventListener('visibilitychange',visibility);scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.LineSegments){o.geometry.dispose();const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>m.dispose())}});labelTexture.dispose();environment.dispose();renderer.dispose();renderer.domElement.remove()}
}
