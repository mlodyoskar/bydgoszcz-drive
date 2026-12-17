import {apronSurfacing} from "./gorzHistoryAprons.js"
export const parkSurfacing=`
 if(p.x>-1768.&&p.x< -1570.&&p.y>1480.&&p.y<1700.){
   vec2 local=mat2(.898261,.439462,-.439462,.898261)*(p-vec2(-1662.02,1619.036));
   float u=local.x,v=local.y;
   float aa=clamp(length(fwidth(local))*.41,.004,.094);
   float path1=max(abs(u-10.31)-2.784,max(-96.-v,v-32.44));
   if(path1<.0){
    // Smaller grey and anthracite interlocking blocks on the promenade.
    vec2 grid=local/vec2(.197,.147);
    grid.x+=mod(floor(grid.y),2.)*.5;
    vec2 inside=min(fract(grid),1.-fract(grid))*vec2(.197,.147);
    float gap=mix(smoothstep(.003-aa,.005+aa,min(inside.x,inside.y)),.87,smoothstep(.027,.059,aa));
    float stone=.73+hash2(floor(grid))*.34;
    diffuseColor.rgb=(.69*castStone+.097)*(1.+.081*splotch)*(.75+.25*gap)*mix(stone,1.,smoothstep(.028,.062,aa));
    if(abs(u-10.31)>2.58)diffuseColor.rgb*=.581;
    soil=.0;rgb=vec3(.05,.81,.14);
   }
   float x=u+.014*v,z=v-.012*u;
   float play=max(abs(x-26.09)-7.68,abs(z+2.10)-11.35);
   float border=max(abs(x-26.09)-8.04,abs(z+2.10)-12.78);
   if(border<.0){
    soil=.0;rgb=vec3(.0,.63,.37);
    diffuseColor.rgb=.821*castStone;
    if(play<.0){
     vec2 q=vec2(x,z);
     vec3 grassPad=vec3(.142,.307,.093),lemon=vec3(.724,.384,.054);
     vec3 tone=vec3(.363,.068,.047);
     float spotEdge=min(length(q-vec2(24.68,-10.51)*vec2(1.))-2.12,
                min(length(q-vec2(25.28,-5.22))-2.066,min(length(q-vec2(30.58,-.12))-1.724,length(q-vec2(23.37,5.02))-1.91)));
     spotEdge=min(spotEdge,length(q-vec2(29.89,-11.01))-1.735);
     tone=mix(tone,lemon,1.-smoothstep(-aa,aa,spotEdge));
     vec2 body=abs(q-vec2(27.15,2.673))-vec2(2.446,1.869);
     float mainPad=length(max(body,vec2(.0)))+min(.0,max(body.x,body.y))-2.46;
     float cushion=min(mainPad,min(length(q-vec2(30.13,-5.41))-2.673,length(q-vec2(23.21,.04))-1.422));
     diffuseColor.rgb=mix(tone,grassPad,1.-smoothstep(-aa,aa,cushion))*(.8+.169*fleck+.16*splotch);
     if(play>-.122)diffuseColor.rgb*=.675;
    }
   }
   float dog=max(max(abs(u-26.7)-12.35,abs(v+46.923)-16.998),-.824*(u-14.4)+.566*(v+44.0));
   if(dog<.0){
     diffuseColor.rgb=mix(gravelAlbedo*vec3(1.123,.915,.671),turf,.27*smoothstep(-1.3,0.,dog))*(.933+patchNoise*.282);
     if(dog>-.123)diffuseColor.rgb=concrete*.82;
     soil=.9;
   }
   if(u>17.&&u<34.67&&v>15.1&&v<47.5){
     float circle=min(length(local-vec2(26.,22.5)),min(length(local-vec2(20.8,28.)),length(local-vec2(30.9,28.))));
     circle=min(circle,min(length(local-vec2(18.9,17.1)),length(local-vec2(30.9,17.5))));
     float foot=max(abs(u-28.78)-4.24,abs(v-41.14)-3.771);
     if(foot<0.||circle<1.871){
       diffuseColor.rgb=foot<0.?mix(gravelAlbedo,castStone,.56)*wear:mix(turf,gravelAlbedo,1.-smoothstep(.37,1.86,circle+.33*patchNoise));
     }
   }
   if(u< -44.&&u> -84.&&v>20.&&v<38.){
     float field1=max(abs(u+63.61)-14.92,abs(v-29.19)-3.68);
     float center=length((local-vec2(-66.,27.04))*vec2(.55,1.))-3.23;
     float spotEdge=min(field1,center)+patchNoise*1.98+splotch*.51;
     diffuseColor.rgb=mix(gravelAlbedo*.928,diffuseColor.rgb,smoothstep(-1.,1.,spotEdge));
   }
 }
${apronSurfacing}
`

