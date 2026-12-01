import React,{useEffect,useRef,useState} from 'react'
import {paint} from '../models/images'
import {Icon} from './Icon'

function Upload({children,onFile,primary=false}) {
  const ref = useRef()
  return <><button className={primary?'primary':''} onClick={()=>ref.current.click()}><Icon name="upload"/>{children}</button><input hidden ref={ref} type="file" accept="image/png,image/jpeg" onChange={e=>{if(e.target.files[0]) onFile(e.target.files[0]); e.target.value=''}}/></>
}
function Frame({data,label,enhanced=false}) {
  const ref=useRef()
  useEffect(()=>paint(ref.current,data),[data])
  return <div className={'frame '+(enhanced?'enhanced':'')}><canvas role="img" aria-label={label} ref={ref}/><div className="corners" aria-hidden="true"><i/><i/><i/><i/></div><span className="imageLabel"><b/>{label}</span></div>
}
function GroupTitle({icon,children}) {return <h2><span className="tile"><Icon name={icon}/></span>{children}</h2>}
function Chart({a,b}) {
  if(!a||!b)return null
  const group = bins => Array.from({length:64},(_,i)=>bins.slice(i*4,i*4+4).reduce((s,n)=>s+n,0))
  const series=[group(a.bins),group(b.bins)], max=Math.max(...series.flat())
  return <><svg className="plot" viewBox="0 0 600 100" preserveAspectRatio="none" role="img" aria-label="Pixel count by grayscale intensity from zero to 255">{[10,35,60,85].map(y=><path key={y} d={'M0 '+y+'H600'} stroke="#e5e7ee" strokeDasharray="4 5"/>)}{series.map((s,j)=>{
    const line=s.map((v,i)=>(i?'L':'M')+(i*600/63)+' '+(98-92*v/max)).join(' ')
    const color=j?'#7952ed':'#8391a4'
    return <g key={j}><path d={line+'L600 99H0Z'} fill={color} opacity=".13"/><path d={line} fill="none" stroke={color} strokeWidth="2"/></g>
  })}</svg><div className="axis"><span>0</span><span>64</span><span>128</span><span>192</span><span>255</span></div></>
}
export function Workspace({lab:l}) {
  const [mode,setMode]=useState('Side by side'), [position,setPosition]=useState(50)
  return <>
    <div className="intro"><div><h1>Enhancement workspace</h1><p>Explore and evaluate chest X-ray contrast enhancement.</p></div><Upload primary onFile={f=>l.load(f)}>Upload X-ray</Upload></div>
    {l.error && <p role="alert">{l.error}</p>}
    <section className="card viewer"><header><GroupTitle icon="scan">Image comparison</GroupTitle><div className="seg">{['Side by side','Overlay'].map((m,i)=><button key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}><Icon size={16} name={i?'overlay':'split'}/>{m}</button>)}</div></header>
    {mode==='Side by side'?<div className="pair"><Frame data={l.source} label="Original"/><Frame data={l.output} label="Enhanced" enhanced/></div>:<><div className="overlay"><Frame data={l.source} label="Original"/><div className="over" style={{clipPath:'inset(0 '+(100-position)+'% 0 0)'}}><Frame data={l.output} label="Enhanced" enhanced/></div><div className="divider" style={{left:position+'%'}}/></div><label className="wipe">Overlay position<input type="range" value={position} onChange={e=>setPosition(+e.target.value)}/>{position}%</label></>}
    <div className="viewerFoot"><span><Icon name="photo" size={15}/>{l.source?.name || 'Loading image…'} <em>·</em> {l.source?.width} × {l.source?.height} px</span><button className="textBtn" disabled={!l.output} onClick={l.save}><Icon name="download" size={16}/>Export PNG</button></div></section>
    <div className="lower"><section className="card settings"><GroupTitle icon="sliders">Enhancement controls</GroupTitle><label>Enhancement method<select value={l.method} onChange={e=>l.setMethod(e.target.value)}><option>CLAHE</option><option>Histogram matching</option></select></label>
    {l.method==='CLAHE'?<><label className="rangeLabel">Clip limit <output>{l.clip.toFixed(1)}</output><input type="range" min="1" max="8" step=".1" value={l.clip} onChange={e=>l.setClip(+e.target.value)}/></label><label>Tile grid<select value={l.grid} onChange={e=>l.setGrid(+e.target.value)}>{[2,4,8,16].map(v=><option value={v} key={v}>{v} × {v}</option>)}</select></label></>:<div className="ref"><label>Reference image</label><p>{l.reference?.name}</p><Upload onFile={f=>l.load(f,'reference')}>Choose reference</Upload>{l.reference?.name !== 'Midtone reference (synthetic)' && <button className="textBtn" onClick={l.resetReference}>Use midtone reference</button>}</div>}
    {!l.sample&&<button className="textBtn" onClick={()=>l.load(null)}>Restore sample X-ray</button>}</section>
    <section className="card analysis"><GroupTitle icon="chart">Intensity analysis</GroupTitle><div className="graphHead"><strong>Grayscale histogram</strong><div className="legend"><span>Original</span><span>Enhanced</span></div></div><Chart a={l.originalStats} b={l.outputStats}/><table><thead><tr><th>Evaluation metric</th><th>Original</th><th>Enhanced</th></tr></thead><tbody>{[['Mean intensity','mean'],['RMS contrast','contrast'],['Entropy (bits)','entropy']].map(([name,key])=><tr key={key}><th>{name}</th><td>{l.originalStats?.[key].toFixed(2)}</td><td>{l.outputStats?.[key].toFixed(2)}</td></tr>)}</tbody></table><button className="textBtn csv" onClick={l.saveMeasurements} disabled={!l.output}><Icon name="download" size={15}/>Export measurements</button></section></div>
  </>
}
