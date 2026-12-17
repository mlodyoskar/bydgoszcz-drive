export {attachGdanska} from "./gdanska-square.js"
import {wolnosci} from "./gdanska-wolnosci.js"
import {peter} from "./gdanska-peter.js"
import {jedynak} from "./gdanska-jedynak.js"
import {hotel} from "./gdanska-hotel.js"
const sites={
 192:[40.95,hotel],
 195:[42.718,peter],
 3819:[42.913,wolnosci],
 2830:[40.95,jedynak]
}
export function gdanska(g,shade,d,b,detail,f){
 const rec=sites[b.index]
 if(!rec)return false
 let base=g.base,glassBase=g.panes?.base
 g.base=rec[0]
 if(g.panes)g.panes.base=g.base
 rec[1](g,d,b,detail,f,shade)
 g.base=base
 if(g.panes)g.panes.base=glassBase
 return true
}
export function gdanskaLabels(d,rows){
 const data={
   hotel:['HOTEL „POD ORŁEM”','#ffdb84','#ce8261','Georgia'],
   rooms:['HOTEL','#3c2615','#cca65d','Georgia'],
   dining:['GDAŃSKA 14','#f2ca78','#302326','Georgia'],
   restaurant:['RESTAURACJA','#dfbc7c','#2d2322','Georgia'],
   cafe:['1896','#71472e','#f4dac2','Georgia'],
   eagle:['POD ORŁEM','#f0c482','#33241f','Georgia'],
   date:['1896','#774e29','#fff0d3','Georgia'],
   square:['Plac Wolności','#fff9ec','#144274'],
   no1:['1','#fff9ec','#144274'],
   crepes:['MANEKIN','#233544','#eec47e','Georgia'],
   jedynak:['JEDYNAK','#ecd7b5','#523732','Georgia'],
   retail:['ROSSMANN','#a1212d','#f6efe0'],
   no15:['15','#1e2630','#e9dfd0'],
   gdanska:['Gdańska','#fff9ec','#144274'],
   dworcowa:['Dworcowa','#fff9ec','#144274'],
   bank:['BANK','#f7e6bf','#17385a']
 }
 d.gdanskaLabels={}
 for(let key in data){
   d.gdanskaLabels[key]=rows.length+64
   rows.push(data[key])
 }
}
