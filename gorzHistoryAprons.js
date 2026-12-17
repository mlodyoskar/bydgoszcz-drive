// Cast concrete stands. The selected polygons have the road mask's
// green paving flag. Keep the public walkways outside the stand limits.
// Joint dimensions are in metres, with derivatives for aerial views.
export const apronSurfacing=`
 if(p.x>-2160.&&p.x< -1092.&&p.y>1935.&&p.y<2335.&&rgb.g>.022){
   bool airStand=p.x< -1860.;
   vec2 localStand;
   float coverage=1.;
   if(airStand){
     localStand=mat2(.96915934,.24643492,-.24643492,.96915934)*(p-vec2(-2000.,2210.));
     vec2 q=localStand;
     if(q.y> -38.||q.x>40.||q.x< -91.||q.y< -166.)coverage=.0;
     if(q.y< -46.&&q.x> -49.&&q.x< -19.9&&q.y> -68.5)coverage=1.;
     if(q.y< -25.&&q.x> -91.&&q.x< -73.3&&q.y> -58.)coverage=1.;
     if(q.x> -56.&&q.x< -48.9)coverage=.0;
   }else{
     localStand=mat2(.99990031,.01411953,-.01411953,.99990031)*(p-vec2(-1200.,2100.));
     vec2 q=localStand;
     float chargeA=max(abs(q.x+16.76)-12.52,abs(q.y-45.87)-45.28);
     float chargeB=max(abs(q.x-27.83)-12.52,abs(q.y-49.39)-48.44);
     float garagePad=max(abs(q.x+137.37)-24.94,abs(q.y-58.57)-18.86);
     coverage=1.-step(.008,min(garagePad,min(chargeA,chargeB)));
   }
   if(coverage>.51){
     vec2 panelSize=airStand?vec2(4.309,3.985):vec2(4.78,3.612);
     vec2 uvSlab=(localStand+vec2(.315,.841))/panelSize;
     vec2 tileID=floor(uvSlab);
     vec2 insideUV=min(fract(uvSlab),1.-fract(uvSlab))*panelSize;
     float pxJoint=max(.0014,length(fwidth(localStand))*.369);
     float seamDepth=min(insideUV.x,insideUV.y);
     float nearView=1.-smoothstep(.064,.334,pxJoint);
     float seam=smoothstep(.011-pxJoint,.023+pxJoint,seamDepth+.019*(fleck-.5));
     float edgeWear=1.-smoothstep(.007,.137,seamDepth-.041*splotch);
     float tone=hash2(tileID+11.);
     vec3 floorCast=concrete*.623+aggregate*.083+vec3(.106,.098,.084);
     floorCast*=mix(.837,1.083,tone)*(.851+.164*patchNoise+.094*tiny+.055*fleck);
     floorCast*=1.-nearView*(.45*(1.-seam)+.12*edgeWear);
     if(airStand){
       // Repaired slabs and grass in older joints on the apron.
       float age=step(.73,tone);
       float weed=(1.-smoothstep(.021,.119,seamDepth))*
          smoothstep(.44,.8,.44*splotch+.56*tiny)*age;
       float spill=smoothstep(.684,.91,patchNoise*.59+splotch*.358+fleck*.096);
       floorCast=mix(floorCast,turf*.881,weed*.764*nearView);
       floorCast*=1.-.384*spill;
     }
     diffuseColor.rgb=mix(diffuseColor.rgb,floorCast,clamp(rgb.g*1.12,.0,1.));
   }
 }
`
