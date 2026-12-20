import { defineConfig,type Plugin } from "vite";
import { existsSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import {viteSingleFile} from "vite-plugin-singlefile";

// Os arquivos do tema local são opcionais. O clone público usa o tema vetorial.
const theme:Plugin={
 name:'tema-opcional',enforce:'pre',
 transform(source,id){
 if(!id.endsWith('.css')||!id.includes('/src/'))return
 const css=source.replace(/url\(["']?\.\/(classic\/[\w./-]+|display\.ttf)["']?\)/g,(url,file)=>{
 if(existsSync('src/'+file))return url
 if(file==='display.ttf')return 'local("Verdana")'
 if(file.includes('LineupBackground'))return 'url("./pitch-vertical.svg")'
 if(file.includes('Lineup'))return 'url("./pitch.svg")'
 if(file.includes('MolduraTopo')||file.includes('TopBackground')||file.includes('BottomBackground'))return 'linear-gradient(#15241a,#273e28,#0a130e)'
 if(file.includes('Moldura'))return 'linear-gradient(#394835,#151e16)'
 return 'radial-gradient(ellipse at center,#1c3022,#050906 78%)'
 })
 return {code:css,map:null}
 }
}
export default defineConfig(({mode})=>({base:'./',define:{__APP_VERSION__:JSON.stringify(JSON.parse(readFileSync('package.json','utf8')).version)},plugins:[theme,...(mode==='portable'?[viteSingleFile()]:[])],build:{outDir:mode==='portable'?'portable':'dist'}}))
