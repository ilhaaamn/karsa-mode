import {useEffect,useRef,useState,type ReactNode} from 'react'

const preference='karsa.taskDrawerWidth'
const minimum=360

function loadWidth(){
  try{
    const value=Number(localStorage.getItem(preference))
    if(Number.isSafeInteger(value)&&value>=minimum) return value
  }catch{ /* Storage may be disabled. */ }
}

type Props={spec:boolean,close:()=>void,children:ReactNode}

export function TaskDrawer(props:Props){
  const [width,setWidth]=useState(loadWidth)
  function save(value:number){
    setWidth(value)
    try{localStorage.setItem(preference,String(value))}catch{ /* Keep the session value. */ }
  }
  return props.children?<Panel {...props} width={width} save={save}/>:null
}

// Discard an unfinished drag on close while retaining the last committed width.
function Panel({spec,close,children,width,save}:Props & {width?:number,save:(value:number)=>void}){
  const [viewport,setViewport]=useState(window.innerWidth)
  useEffect(()=>{
    const resize=()=>setViewport(window.innerWidth)
    window.addEventListener('resize',resize)
    return ()=>window.removeEventListener('resize',resize)
  },[])
  const [preview,setPreview]=useState<number>()
  const start=useRef<number|null>(null)
  const preferred=preview??width??(spec?1040:700)
  function clamp(value:number){
    return Math.min(window.innerWidth,Math.max(minimum,Math.round(value)))
  }
  return <div className="overlay" onClick={close}>
    <div className="task-drawer" style={{width:preferred}} onClick={e=>e.stopPropagation()}>
      <div className="drawer-grip" role="separator" aria-label="Resize task details"
        aria-orientation="vertical" tabIndex={0} aria-valuemin={minimum}
        aria-valuenow={Math.min(preferred,viewport)} aria-valuemax={viewport}
        onKeyDown={e=>{
          if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight') return
          e.preventDefault()
          save(clamp(e.currentTarget.parentElement!.offsetWidth+(e.key==='ArrowLeft'?20:-20)))
        }}
        onPointerDown={e=>{
          if(!e.isPrimary||e.button!==0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          start.current=e.clientX+e.currentTarget.parentElement!.offsetWidth
        }}
        onPointerMove={e=>{
          if(start.current!==null&&e.currentTarget.hasPointerCapture(e.pointerId))
            setPreview(clamp(start.current-e.clientX))
        }}
        onPointerUp={e=>{
          if(start.current!==null&&preview!==undefined&&e.currentTarget.hasPointerCapture(e.pointerId))
            save(clamp(start.current-e.clientX))
        }}
        onLostPointerCapture={()=>{start.current=null;setPreview(undefined)}}/>
      {children}
    </div>
  </div>
}
