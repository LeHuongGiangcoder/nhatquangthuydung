/* eslint-disable */
/* Como Fountain — hàm vẽ lấy nguyên từ bộ asset Como-Fountain (fountain.js),
   chỉ bỏ phần mount/IntersectionObserver: HeroFountain tự lo chuyện đó vì
   tranh hero đã giãn dọc phần vườn, phải chia khung vẽ làm hai lát.
   Toạ độ: khung 760×620 của tranh gốc 941 đơn vị, gốc tia nước ở (380, 584).
   "t" là số giây kể từ lúc bắt đầu màn chào; t = 6 là nhịp phun nhẹ. */
const W=760, H=620, pi=Math.PI, {sin,cos,sqrt}=Math;
const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
const bell=t=>smooth(t/.50)*(1-smooth((t-1.22)/1.14));
const mod=t=>t-Math.floor(t);
const white='#fffffc', pearl='#f6fcff', blue='#9cc6d2', deep='#608d9d';
let seed=221;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const dots=Array.from({length:1900},()=>[rand(),rand(),rand(),rand(),rand(),rand()]);
const jets=[];
// [height at rest, added height, throw, added throw, delay, weight, origin, spokes]
for(const side of [-1,1]){
  for(const j of [[37,76,64,212,.44,2.9,13,3],[55,149,56,146,.28,3.7,11,3],
                  [76,185,32,92,.15,3.4,8,3],[110,243,10,46,.08,4.4,4,3],
                  [144,286,3,13,0,5.3,1,4]]){
    const [lo,more,d,dd,delay,weight,origin,n]=j;
    for(let k=0;k<n;k++)jets.push({side,lo,more,d,dd,delay,weight,origin,k,
      spread:1+(k===1?-.13:k===2?.12:k===3?.05:0),height:1-k*.052,
      phase:rand()*5, width:weight*(k===0?1:.59), drift:rand()-.5});
  }
}
function draw(ctx,t,boost=1){
  const c=ctx, g=1390, pulse=bell(t-.61)*boost;
  c.save(); c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0);
  c.clearRect(0,0,W,H); c.translate(380,584); c.lineCap='round'; c.lineJoin='round';
  function stroke(clr,alpha,w){
    c.lineWidth=w;c.strokeStyle=clr;c.globalAlpha=alpha;c.stroke();
  }
  function mist(x,y,rx,ry,alpha,color){
    c.save();c.translate(x,y); c.scale(rx,ry);
    const fill=c.createRadialGradient(0,0,0,0,0,1);
    fill.addColorStop(0,color);fill.addColorStop(1,color+'00');
    c.globalAlpha=alpha;c.fillStyle=fill;c.fillRect(-1,-1,2,2);c.restore()
  }
  function ring(x,y,rx,ry,op,w,bias){
    c.beginPath();c.ellipse(x,y,rx,ry,0,bias,bias+2.4);
    c.ellipse(x,y,rx,ry,0,bias+pi,bias+pi+2.68);
    stroke(white,op,w);
  }
  // Glints and concentric waves are contained by the surface of the pool.
  c.save();c.beginPath();c.ellipse(-1,-2,433,33,0,0,2*pi);c.clip();
  mist(0,3,84+80*pulse,28,.55,pearl);
  for(let k=0;k<6;k++){
    const a=mod((t*.69+k)/6),r=a*345;
    ring(0,1,r,r*.085,.72*(1-a),2.2-a,k*3+.2*t);
  }
  for(let i=0;i<135;i++){
    const [a,b,d,e,f]=dots[i], x=(a-.5)*806, y=(b-.5)*54;
    c.beginPath(); c.moveTo(x,y);c.lineTo(x+2+24*d,y-.55);
    stroke(i%5===0?deep:white,(.17+.29*sin(t*3.4+f*30)**4)*(1-Math.abs(y)/55),.6+1.45*e);
  }
  for(let i=0;i<28;i++){
    const y=i+3,x=5*sin(t*6+i*2.2),w=(7+19*pulse)*(1+sin(i*3+t*5)*.35);
    c.beginPath();c.moveTo(x-w,y);c.lineTo(x+w,y);stroke(pearl,.7-i*.018,1.8)
  }
  c.restore();
  // Luminous wet core and fine cold shadow underneath the white pigment.
  const height=145+283*bell(t-.67)*boost;
  mist(0,-height*.42,27+13*pulse,height*.59,.49,blue);
  mist(0,-height*.39,18+7*pulse,height*.58,.90,white);
  const impacts=[];
  for(const jet of jets){
    const {side,lo,more,d,dd,delay,weight,origin,k,spread,height,phase,width,drift}=jet;
    const pts=[];
    for(let i=0;i<=116;i++){
      const age=i*.0145, birth=t-age, b=boost*bell(birth-delay);
      const power=(lo+more*b)*height*(1+.032*sin(birth*9+phase)+.017*sin(birth*18+phase)+.024*sin(4*birth));
      const vy=sqrt(2*g*power), life=2*vy/g, u=age/life;
      const radius=(d+dd*b)*spread;
      const x=side*(origin+radius*u+age*(2.5*sin(birth*17+phase)+4*drift+1.2*cos(birth*28+phase)));
      const y=-age*(vy-g*.5*age)+2*drift*u;
      pts.push([x,y,u,b]);
      if(i>0 && pts[i-1][2]<=1 && u>1 && k===0)impacts.push([x,phase,b]);
      if(age>1.66)break;
    }
    // Break curves into narrow brush strokes so the ends fall back as fine spray.
    for(let q=0;q<3;q++){
      c.beginPath();let open=false;
      for(let n=0;n<pts.length;n++){
        let [x,y,u,b]=pts[n];
        const dissolve = n>0 && (Math.abs(pts[n-1][3]-b)>.009) && u>.34;
        if(u>1 || (u>.42 && q>0 && sin(n*2.8-t*41+phase)>1.55-u*.94) || (dissolve&&q!==0&&u>.59&&n%3!==1)){open=false;continue}
        if(dissolve&&q>0&&u>.6){c.moveTo(x,y);c.lineTo(x+.3,y+2);open=false;continue}
        x+=q===0?1.1:q===1?0:-.6;
        if(!open)c.moveTo(x,y);else c.lineTo(x,y);
        open=true;
      }
      if(q===0)stroke(blue,k===0?.19:.11,width*2.45);
      else if(q===1)stroke(pearl,k===0?.76:.48,width*.84);
      else stroke(white,k===0?.97:.66,width*.39);
    }
  }
  // Ballistic mist, white ridges and scattered detached drops.
  for(let q=0;q<6;q++){
    c.beginPath();
    for(let i=q;i<dots.length;i+=6){
      const [a,h,r,e,l,j]=dots[i];
      const jet=jets[Math.floor(h*jets.length)], side=jet.side;
      const age=mod(t/1.84+a)*1.84,birth=t-age,b=bell(birth-jet.delay)*boost;
      const power=(jet.lo+jet.more*b)*jet.height*(.79+.345*r+.035*sin(birth*9+jet.phase));
      const vy=sqrt(2*g*power),u=age*g/(2*vy); if(u>=1||u<.12)continue;
      const travel=jet.d+jet.dd*b;
      const x=side*(jet.origin+travel*u*jet.spread+age*(e-.5)*(55+travel*.24)+age*age*(j-.5)*21);
      const y=age*(age*.5*g-vy);
      c.moveTo(x,y);c.lineTo(x+side*travel*g/(2*vy)*.005,y+(g*age-vy)*(.001+.004*l));
    }
    stroke(q===0?blue:white,[.44,.56,.88,.79,.70,.8][q],[3,1.7,2.2,2.7,3.35,1.4][q])
  }
  // Flecks of soft pigment concentrated around spray crests.
  for(let i=0;i<4;i++){
    const h=[138,109,74,54][i],a=[275,226,172,132][i],dt=[0,.08,.15,.28][i];
    const peak=bell(t-dt-.69)*boost;
    if(i>0 && peak<.01)continue;
    for(const side of [-1,1]){
      const cx=side*(6+[2,9,18,32][i]+[8,25,48,82][i]*peak);
      const y=-(h+a*peak)*(.96+.023*sin(t*9+i));
      mist(cx,y,13+peak*18,19+peak*29,i===0?.29:.16,white);
      c.beginPath();
      for(let j=0;j<44;j++){
        const [a,b,r,e,k]=dots[82*i+j+(side+1)*22];
        const u=mod(a+t*1.7);
        const x=cx+(b-.49)*(14+peak*27)*(u+.66), yy=y+(u-.48)**2*(65+70*peak)+(r-.4)*(31+39*peak);
        c.moveTo(x,yy);c.lineTo(x+.6,yy+(u-.4)*4.8);
      }
      stroke(white,i===0?.87:peak*.72,2.4)
    }
  }
  for(const [x,p,b] of impacts){
    mist(x,-1,24,7,.60,pearl);
    ring(x,0,12+22*mod(t*1.3+p),2.4,.57,1.5,p+t*.9);
    c.beginPath();
    for(let i=0;i<14;i++){
      const f=mod(t*(2+i%3*.48)+i*.321+p);
      const sx=x+(i-7)*f*3, sy=-4*f*(1-f)*(3+(4+8*b)*(.5+.5*sin(i*8+p)));
      c.moveTo(sx,sy);c.lineTo(sx+.45,sy-1.5);
    }
    stroke(white,.79,1.7)
  }
  mist(0,-4,70+50*pulse,14,.94,white);
  c.restore();
}

export { W, H, draw };
