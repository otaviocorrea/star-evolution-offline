import React,{useState} from 'react'
import {newGame,type Game} from './game'
import {Badge,Kit,original} from './sprites'
import './setup.css'

export function Setup({start,cancel}:{start:(g:Game)=>Promise<void>,cancel?:()=>void}){
 const [club,name]=useState(''),[owner,manager]=useState(''),[region,locate]=useState(''),[stadium,rename]=useState('')
 const [primary,paint]=useState('#1764b7'),[ink,accent]=useState('#ffffff'),[busy,setBusy]=useState(false),[error,fail]=useState('')
 const colors=[primary,ink,'#141c25',primary]
 const crest={...original,year:'',primary,secondary:'#102130',ink}
 const ready=club.trim().length>=2&&owner.trim().length>=2&&primary!==ink
 async function create(e:React.FormEvent){
  e.preventDefault()
  if(!ready||busy)return
  const g=newGame(club.trim())
  if(g.clubs.slice(1).some(c=>c.name.localeCompare(club.trim(),'pt-BR',{sensitivity:'base'})===0)){fail("Já existe um adversário com esse nome. Escolha outro.");return}
  g.owner=owner.trim()
  g.region=region.trim()||'Brasil'
  g.stadium=stadium.trim()||'Estádio '+club.trim()
  g.crest=crest;g.colors=colors;g.kit=21
  setBusy(true);fail('')
  try{await start(g)}catch{fail('Falha ao salvar. Confira o armazenamento e tente novamente.');setBusy(false)}
 }
 return <main className="setup">
 <div className="setupBox">
 <header><div>STAR EVOLUTION <b>OFFLINE</b></div><h1>Fundar um clube</h1><p>Escolha o nome do seu time e as cores que ele vai levar a campo.</p></header>
 <form onSubmit={create}>
 <div className="clubData">
 <label>Nome do clube<input autoFocus required minLength={2} maxLength={28} value={club} onChange={e=>name(e.target.value)}/></label>
 <label>Seu nome de dirigente<input required minLength={2} maxLength={28} value={owner} onChange={e=>manager(e.target.value)}/></label>
 <label>Região <small>opcional</small><input maxLength={26} value={region} onChange={e=>locate(e.target.value)}/></label>
 <label>Nome do estádio <small>opcional</small><input maxLength={32} value={stadium} onChange={e=>rename(e.target.value)}/></label>
 </div>
 <div className="clubPreview">
 <div><Badge name={club.trim()||"★"} crest={crest}/><Kit colors={colors}/></div>
 <div><label>Principal<input type="color" value={primary} onChange={e=>paint(e.target.value)}/></label>
 <label>Contraste<input type="color" value={ink} onChange={e=>accent(e.target.value)}/></label></div>
 </div>
 <footer>
 <span>{cancel?'Ao criar o novo clube, a carreira atual ficará guardada em “Carreira anterior”.':'Dados locais · Sem cadastro online'}</span>
 {cancel&&<button type="button" disabled={busy} onClick={cancel}>Cancelar</button>}
 <button type="submit" disabled={!ready||busy}>{busy?'Salvando…':'Criar clube'}</button>
 </footer>
 {(error||primary===ink)&&<p role="alert">{error||'Escolha duas cores diferentes.'}</p>}
 </form>
 </div></main>
}
