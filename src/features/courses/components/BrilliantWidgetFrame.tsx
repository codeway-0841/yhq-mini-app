import { useEffect, useMemo, useRef } from 'react'

export interface BrilliantWidgetFrameProps {
  compiledJs: string
  moduleName: string
  interactiveType?: 'solvable' | 'playground'
  /** Increment to send { tag: 'CheckCorrectness' } to the Elm widget. */
  checkSignal?: number
  onPort?: (msg: { tag?: string; [key: string]: unknown }) => void
  onError?: (msg: string) => void
}

function buildIframeDoc(compiledJs: string, moduleName: string, interactiveType: string): string {
  // Elm widget runtime uses Brilliant's own Panda CSS inside the isolated frame.
  // initialWidth va geometriya javoblari haqiqiy iframe o'lchamidan olinadi.
  const flags = {
    visualizationKey: moduleName,
    initialWidth: 358,
    mainModifierKey: 'cmd',
    // Brilliant manager always boots Elm with interactiveType:'playground',
    // regardless of whether the asset is a solvable problem.
    interactiveType: 'playground',
    location: 'v3-lesson',
    experiments: {},
    operatingSystem: null,
    debugMode: false,
    solvableAttemptBehavior: 'AllowMultipleAttempts',
  }
  void interactiveType
  return `<!doctype html><html><head><meta charset="utf-8">
<base href="${typeof window !== 'undefined' ? window.location.origin : 'https://brilliant.org'}/">
<link rel="stylesheet" href="/brilliant/polygons/assets/25j833ur1vg3n.css">
<link rel="stylesheet" href="/brilliant/polygons/assets/43nwnwjr8-pl-.css">
<link rel="stylesheet" href="/brilliant/polygons/assets/157prbu77y-tm.css">
<style>html,body{margin:0;padding:0;width:100%;height:100%;background:#efefef;color:#141414;overflow:hidden}#mount{min-height:100vh}</style>
</head><body data-theme="light"><script>
window.Elm={};
try{ ${compiledJs} }catch(e){ parent.postMessage({type:'bch-error',msg:String(e)},'*'); }
function resolve(n){let c=window.Elm;for(const p of n.split('.')){c=c&&c[p]}return c&&typeof c.init==='function'?c:null}
let app=null;
const mod=resolve(${JSON.stringify(moduleName)});
if(mod){try{
  const width=document.documentElement.clientWidth||358, height=document.documentElement.clientHeight||420;
  const rectOf=(el)=>{const r=el?el.getBoundingClientRect():{x:0,y:0,left:0,top:0,right:width,bottom:100,width,height:100};return {scene:{width,height},viewport:{x:0,y:0,width,height},element:{x:r.x,y:r.y,width:r.width,height:r.height,top:r.top,left:r.left,right:r.right,bottom:r.bottom}}};
  const flagsWithWidth=Object.assign({},${JSON.stringify(flags)},{initialWidth:width});
  const wrapper=document.createElement('div');wrapper.style.height='100%';wrapper.className='viz-elm';
  const node=document.createElement('div');wrapper.appendChild(node);document.body.appendChild(wrapper);
  app=mod.init({flags:flagsWithWidth,node});
  app.root=wrapper;
  // Brilliant manager protokoli: container bounds + DocumentPointerEvent (drag/rotate)
  const sendMgr=(m)=>{try{app.ports?.fromManagerToInteractive?.send(m)}catch(_){}};
  const bounds=()=>{const r=wrapper.getBoundingClientRect();return {scene:{width:r.width,height:r.height},viewport:{x:0,y:0,width:r.width,height:r.height},element:{x:r.x,y:r.y,width:r.width,height:r.height,top:r.top,left:r.left,right:r.right,bottom:r.bottom}}};
  const sendBounds=()=>{const r=wrapper.getBoundingClientRect();sendMgr({tag:'ContainerBoundsChanged',containerWidth:r.width,containerOffset:{x:r.left,y:r.top},cssScale:1});try{app.ports?.containerSizeReceived?.send(r.width)}catch(_){}sendMgr({tag:'ContainerWidthChanged',containerWidth:r.width})};
  sendBounds();
  sendMgr({tag:'Resume'});
  new ResizeObserver(sendBounds).observe(wrapper);
  const ser=(e)=>({type:e.type,clientX:e.clientX,clientY:e.clientY,offsetX:e.offsetX,offsetY:e.offsetY,pointerId:e.pointerId,isPrimary:e.isPrimary,button:e.button,buttons:e.buttons,shiftKey:e.shiftKey,altKey:e.altKey,ctrlKey:e.ctrlKey,metaKey:e.metaKey,timeStamp:e.timeStamp,pointerType:e.pointerType});
  const sendPtr=(e)=>sendMgr({tag:'DocumentPointerEvent',event:ser(e),interactiveContainerBounds:bounds()});
  document.addEventListener('pointerdown',sendPtr,{capture:true});
  document.addEventListener('pointermove',sendPtr,{capture:true});
  document.addEventListener('pointerup',sendPtr,{capture:true});
  document.addEventListener('pointercancel',sendPtr,{capture:true});
  app.ports?.fromInteractiveToManager?.subscribe(m=>{
    parent.postMessage({type:'bch-port',msg:m},'*');
    try{
      if(m.tag==='GetDomElement'){const el=m.id?document.getElementById(m.id):document.body.firstElementChild;app.ports?.fromManagerToInteractive?.send({tag:'GotDomElement',bucket:m.bucket,extraInfo:m.extraInfo??null,result:rectOf(el)})}
      if(m.tag==='GetDomElements'){const r={};for(const id of (m.ids||[])){r[id]=rectOf(document.getElementById(id))}app.ports?.fromManagerToInteractive?.send({tag:'GotDomElements',bucket:m.bucket,results:r})}
    }catch(_){}
  });
}catch(e){parent.postMessage({type:'bch-error',msg:String(e)},'*')}}
window.addEventListener('message',e=>{if(e.data&&e.data.type==='manager'&&app){try{app.ports?.fromManagerToInteractive?.send(e.data.msg)}catch(_){}}});
</script></body></html>`
}

/** Asl Brilliant Elm widget'ini izolyatsiya qilingan iframe da 1:1 ishga tushiradi. */
export function BrilliantWidgetFrame({
  compiledJs, moduleName, interactiveType = 'solvable', checkSignal = 0, onPort, onError,
}: BrilliantWidgetFrameProps) {
  const frameRef = useRef<HTMLIFrameElement | null>(null)
  const onPortRef = useRef(onPort)
  const onErrorRef = useRef(onError)
  onPortRef.current = onPort
  onErrorRef.current = onError

  const srcdoc = useMemo(
    () => buildIframeDoc(compiledJs, moduleName, interactiveType),
    [compiledJs, moduleName, interactiveType],
  )

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return
      if (event.data?.type === 'bch-port') onPortRef.current?.(event.data.msg ?? {})
      if (event.data?.type === 'bch-error') onErrorRef.current?.(String(event.data.msg ?? ''))
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [])

  useEffect(() => {
    if (checkSignal > 0) {
      frameRef.current?.contentWindow?.postMessage({ type: 'manager', msg: { tag: 'CheckCorrectness' } }, '*')
    }
  }, [checkSignal])

  return (
    <iframe
      ref={frameRef}
      title={moduleName}
      sandbox="allow-scripts allow-same-origin"
      srcDoc={srcdoc}
      className="block h-[420px] w-full rounded-2xl border-0 bg-[#efefef]"
    />
  )
}
