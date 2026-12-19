// The mobile graph has the same stable segment numbers and weights as
// the desktop graph. Read unmodified properties directly from the road,
// instead of copying them onto each of almost 300k segment objects.
export class StreetPart {
  constructor(r,index,id,len,offset,name,width,lanes){
    this.r=r
    this.index=index
    this.segmentId=id
    this.len=len
    this.offset=offset
    this.name=name
    this.w=width
    this.lanes=lanes
  }
  get x(){return this.r[6][2*this.index]}
  get z(){return this.r[6][2*this.index+1]}
  get X(){return this.r[6][2*this.index+2]}
  get Z(){return this.r[6][2*this.index+3]}
  get ux(){return (this.X-this.x)/this.len}
  get uz(){return (this.Z-this.z)/this.len}
  get cl(){return this.r[1]}
  get flags(){return this.r[3]}
  get speed(){return this.r[5]}
  get track(){return !!(this.flags&4096)}
  get cycle(){return !!(this.flags&32)}
  get tram(){return !!(this.flags&64)}
  get double(){return !(this.flags&1)&&this.cl<=2&&this.r[4]>=3}
  get first(){return this.index===0}
  get last(){return 2*this.index+4===this.r[6].length}
}

// Most vertices have just two exits. Keep both in the junction itself.
// Only real intersections have to allocate an overflow list.
export class Junction {
  constructor(x,z){
    this.x=x;this.z=z;this.length=0
    this.a=null;this.first=0;this.b=null;this.second=0
  }
  add(node,cost){
    switch(this.length++){
      case 0:this.a=node;this.first=cost;break
      case 1:this.b=node;this.second=cost;break
      default:(this.rest??=[]).push([node,cost])
    }
  }
  get e(){return this}
  push([node,cost]){this.add(node,cost);return this.length}
  *[Symbol.iterator](){
    if(this.a)yield [this.a,this.first]
    if(this.b)yield [this.b,this.second]
    if(this.rest)yield* this.rest
  }
}
