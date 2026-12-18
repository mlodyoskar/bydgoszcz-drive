// Curated entrances. They have their own heading and do not change the
// landmark indices used by savegames, discoveries or shared rooms.
const entry=(name,type,x,z,a,tip,search="")=>({
 name,type,x,z,a,tip,walk:true,search
})
export const walks=[
 entry("Wysepka na Brdzie","brodzenie",10,165,0,"Wejdź do rzeki prosto przed siebie","płycizna woda nurt brzeg wyspa"),
 entry("Pod Mostem Staromiejskim","pływanie",61.5,167,1.91,"Przepłyń pod mostem w stronę barki","wpław brda rzeka"),
 entry("Skok z mostu","skok do wody",91.9,181.4,1.2916,"W + Shift · skocz przed balustradą","most staromiejski brda"),
 entry("Bulwar nad Brdą","wyjście na brzeg",61,185,Math.PI,"Płyń przed siebie w stronę niskiego brzegu","pływanie podciągnięcie"),
 entry("Przy Lemarze","pływanie",123,197,Math.PI,"Opłyń zacumowaną barkę","barka lemara brda"),
 entry("Ogródki na Rynku","deptak",43.13,330.6,1.856,"Przejdź między stolikami i kamienicami","bistro stary rynek"),
 {...entry("Stary Rynek 15","pokaz w oknie",54.35,327.67,1.853,"Zatrzymaj się na chwilę pod oknem","mistrz twardowski"),windowShow:true},
 entry("Spacer po Górzyskowie","osiedle",-1595.6,1558.38,2.52,"Wzdłuż ogrodzenia · ul. Józefa Brandta","górzyskowo"),
 entry("Niemcz · Rutkiewicza","przystanek",2637,-7069.47,-2.61,"Spacer od przystanku","niemcz wiata"),
 entry("Kładka nad Młynówką","wspinaczka",-401.3,230.3,-3.066,"Podpłyń do poręczy i naciśnij spację","pływanie rzeka pomost")
]
