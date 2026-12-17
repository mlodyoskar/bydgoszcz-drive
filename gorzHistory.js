import {chapel,parishCemetery,attachCemeteries} from './gorzHistoryCemetery.js'
import {church,presbytery,attachChurch} from './gorzHistoryChurch.js'
import {school12,schoolExtension,attachKcynska} from './gorzHistoryKcynska.js'
import {school61,school61Annex,attachKrucza} from './gorzHistoryKrucza.js'
import {school30,attachCzackiego} from './gorzHistoryCzackiego.js'
import {kossaka,kossakaWing,attachKossaka} from './gorzHistoryKossaka.js'
import {mzk,attachMzk} from './gorzHistoryMzk.js'
import {aero,attachAero} from './gorzHistoryAero.js'
import {wident,attachWident} from './gorzHistoryWident.js'
import {postOfficeKcynska,attachPostOffice} from './gorzHistoryPost.js'
import {bielicka,attachBielicka} from './gorzHistoryBielicka.js'
import {dmowskiego,attachDmowskiego} from './gorzHistoryDmowskiego.js'
import {kacperek,attachKacperek} from './gorzHistoryKacperek.js'
import {bath,attachBath} from './gorzHistoryBath.js'
import {logistyk,ikara18,attachIkara} from './gorzHistoryIkara.js'
import {magazyn,attachMagazyn} from './gorzHistoryMagazyn.js'
import {foton,attachFoton} from './gorzHistoryFoton.js'
const sites={
 6235:[70.24,foton],
 66244:[70.282,magazyn],
 63735:[68.48,logistyk],977:[68.72,ikara18],
 6527:[71.16,bath],
 9112:[70.061,kacperek],
 1078:[70.6,dmowskiego],
 4557:[70.245,bielicka],
 22077:[70.395,wident],22078:[70.395,wident],
 9060:[70.28,aero],9061:[69.96,aero],9062:[70.24,aero],9063:[70,aero],38120:[70.28,aero],
 4733:[70,mzk],4764:[69.815,mzk],5748:[69.781,mzk],5749:[69.788,mzk],
 5750:[69.76,mzk],5751:[69.617,mzk],5752:[69.695,mzk],5753:[69.703,mzk],5755:[69.8,mzk],
 5816:[70.193,kossaka],5824:[70.193,kossakaWing],5820:[70.193,kossakaWing],5819:[70.193,kossakaWing],
 5813:[70.193,kossakaWing],5815:[70.193,kossakaWing],5811:[70.193,kossakaWing],
 38206:[71.245,school30],38207:[71.245,school30],
 5834:[69.772,school61],5832:[69.772,school61Annex],5830:[69.772,school61Annex],5828:[69.772,school61Annex],
 6179:[70.193,school12],55741:[70.158,schoolExtension],55742:[70.158,schoolExtension],
 25051:[70.062,schoolExtension],62630:[70.014,schoolExtension],
 5768:[70.233,church],5765:[70.126,presbytery],5762:[70.246,parishCemetery],6184:[70.162,chapel]
}
export function attachGorzHistory(d){
 attachFoton(d)
 attachMagazyn(d)
 attachIkara(d)
 attachBath(d)
 attachKacperek(d)
 attachDmowskiego(d)
 attachBielicka(d)
 attachPostOffice(d)
 attachWident(d)
 attachAero(d)
 attachMzk(d)
 attachChurch(d)
 attachKossaka(d)
 attachCzackiego(d)
 attachKrucza(d)
 attachKcynska(d)
 attachCemeteries(d)
}
export function gorzHistory(g,shade,d,b,detail,f){
 if(b.index===6890){postOfficeKcynska(g,d,detail);return false}
 const rec=sites[b.index]
 if(!rec)return false
 let h=g.base,glass=g.panes?.base
 g.base=rec[0]
 if(g.panes)g.panes.base=rec[0]
 rec[1](g,d,b,detail,f,shade)
 g.base=h
 if(g.panes)g.panes.base=glass
 return true
}
export function gorzHistoryLabels(d,rows){
 d.gorzLabels={}
 let texts={
   outlet:['SIMPLE OUTLET','#f7f5ed','#252932'],
   p13:['13','#f8f6df','#21487a'],
   translations:['TŁUMACZENIA','#584b49','#d7d1c7'],
   let:['DO WYNAJĘCIA','#ecc238','#36557b'],
   office:['PIĘKNA 13','#e8e8d8','#36557b'],
   locations:['POMIESZCZENIA BIUROWE I MAGAZYNOWE','#f7f3e7','#36557b'],
   foton:['FOTON','#674425','#cbb97f'],
   jointStock:['SPÓŁKA AKCYJNA','#68492b','#cbb97f'],
   postBox:['InPost','#383838','#e6e5e1'],
   inpost24:['Paczkomat 24h','#353232','#e6e5e1'],
   mag:['DOSTAWY','#ecede9','#30414d'],
   g14:['GÓRZYSKOWO 14','#ebedea','#30414d'],
   magOffice:['BIURO','#eef1ef','#30414d'],
   mag14:['14','#f7f8ec','#204873'],
   logistyk:['KLUB  LOGISTYK','#f7f1df','#852635'],
   brygada:['KLUB 1. BRYGADY LOGISTYCZNEJ','#f6e5d4','#912c34'],
   s101:['SZUBIŃSKA 101','#f7f7f2','#1f4b77'],
   ikara18:['18','#f8f6dd','#224976'],
   bathClinic:['CENTRUM ZDROWIA','#ebce74','#201e1c'],
   bathName:['Łaźnia Miejska','#ebce74','#201e1c','Georgia'],
   bath2:['2','#f8f7ec','#26598a'],
   bathYear:['1928','#ebce74','#201e1c','Georgia'],
   bathCentre:['CENTRUM','#ebce74','#201e1c'],
   bathHealth:['ZDROWIA','#ebce74','#201e1c'],
   kac:['KACPEREK','#952b2f','#6298bb'],
   publicKindergarten:['PRZEDSZKOLE PUBLICZNE','#f9f8df','#ba261f'],
   p34:['PRZEDSZKOLE NR 34','#fdf8e3','#ad2221'],
   explorers:['MALI ODKRYWCY','#fff5d5','#487299'],
   retrofit:['TEREN BUDOWY','#21201d','#e4c140'],
   eco:['EKOPRZEDSZKOLE','#f8f6df','#426d4e'],
   daisy:['STOKROTKA','#fbf7da','#577045'],
   p70:['PRZEDSZKOLE NR 70','#f6e2d9','#b03c45'],
   fortyone:['41','#251e18','#dfddd6'],
   post:['Poczta Polska','#f7eee3','#c61d2a'],
   fup:['FUP Bydgoszcz 21','#f5eede','#bc1a29'],
   fortyfour:['44','#eeeeee','#254a73'],
   wident:['Wident','#2b5477','#e8e5d7'],
   stoma:['STOMATOLOGIA','#e7e5df','#2f5382'],
   implant:['IMPLANTOLOGIA','#e7e5df','#2f5382'],
   laryng:['LARYNGOLOGIA','#e7e5df','#2f5382'],
   usg:['USG  DOPPLER  RTG','#e7e5df','#2f5382'],
   ortho:['ORTODONCJA','#e7e5df','#2f5382'],
   surgery:['CHIRURGIA','#e7e5df','#2f5382'],
   caution:['UWAGA','#8b3632','#ebe6d9'],
   yak:['SP-ABD','#232932','#e0611c'],
   an2:['SP-FMA','#263656','#efece1'],
   cessna:['SP-KHM','#273b56','#efece1'],
   puchacz:['SP-3234','#284962','#efece1'],
   club:['AEROKLUB BYDGOSKI','#e9edea','#224870'],
   airOffice:['AEROKLUB','#e9edea','#224870'],
   b28:['28d','#f6f7ed','#26598a'],
   workshop:['WARSZTAT','#efebdf','#466559'],
   hangar:['HANGAR','#264b5b','#d7d9d3'],
   mzk:['MIEJSKIE ZAKŁADY KOMUNIKACYJNE','#f3f0e8','#355743'],
   no11:['11','#f1f0eb','#245088'],
   adm:['ADMINISTRACJA','#ecede8','#324d74'],
   dispatch:['DYSPOZYTORNIA','#f1f0e9','#2b466d'],
   depot:['ZAJEZDNIA','#e7ac49','#0e171c'],
   depotFull:['ZAJEZDNIA AUTOBUSOWA','#edece5','#214b73'],
   gate:['TEREN CHRONIONY','#e8e4de','#79423b'],
   pumps:['STACJA PALIW','#ebebe8','#205589'],
   service:['HALA OBSŁUGI','#efebe9','#18467b'],
   k72:['72','#ecebee','#275273'],
   sp30:['SZKOŁA PODSTAWOWA NR 30','#f8f3ec','#a8201f'],
   cz8:['CZACKIEGO 8','#454339','#e3c371'],
   mum:['MUMINKI','#fff8e6','#9a4c44'],
   no8:['8','#f4f4eb','#244371'],
   sp30title:['SZKOŁA PODSTAWOWA NR 30','#eceeea','#38545f'],
   sp61:['SZKOŁA PODSTAWOWA NR 61','#f8f3ec','#aa201e'],
   p24:['PRZEDSZKOLE NR 24','#f8f3ec','#ac2121'],
   zs32:['ZESPÓŁ SZKÓŁ NR 32','#f8f3ec','#ac2121'],
   no5a:['5a','#f7f5eb','#244371'],
   sp12:['SZKOŁA PODSTAWOWA NR 12','#fff6eb','#ac1d21'],
   council:['RADA OSIEDLA GÓRZYSKOWO','#e5ebf5','#224d72'],
   no49:['49','#f8f8fb','#18467b'],
   parish:['NMP MATKI KOŚCIOŁA','#e4e6ed','#234363','Georgia'],
   mass:['MSZE ŚWIĘTE','#4b3b32','#d4bb95','Georgia'],
   enter:['WEJŚCIE','#61e063','#111915'],
   cemetery:['CMENTARZ','#ecede7','#3e5257','Georgia']
 }
 for(let [name,spec] of Object.entries(texts)){
  d.gorzLabels[name]=rows.length+64
  rows.push(spec)
 }
}
