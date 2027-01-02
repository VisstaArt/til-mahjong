const scene = (() => {
  const canvas=document.querySelector("canvas"), c=canvas.getContext("2d");
  const art=new Image(),boat=new Image();
  art.src="gallery.webp";boat.src="vapur.webp";
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const {sin,cos,PI,pow}=Math, clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x);
  let mode=0,score=0,damage=0,event="",start=0,last=0;
  function glow(x,y,r,rgb,a){
    c.save();c.globalCompositeOperation="lighter";
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,"rgba("+rgb+","+a+")");g.addColorStop(1,"rgba("+rgb+",0)");
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function star(x,y,r){
    if(r<1)return;
    glow(x,y,r,"119,209,255",.5);
    c.save();c.translate(x,y);c.rotate(.27);c.fillStyle="#ffffef";
    for(let i=0;i<4;i++){c.rotate(PI/2);c.beginPath();c.moveTo(-r*.07,0);c.lineTo(0,-r);c.lineTo(r*.07,0);c.fill()}
    c.restore();
  }
  function path(coords,fill,stroke,width){
    c.beginPath();for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  const coast=new Image(), hazards=new Image();
  coast.src='coast.webp'; hazards.src='hazards.webp';
  const rects=[[18,91,617,303],[641,32,594,362],[27,419,596,394],
    [633,646,604,166],[18,878,613,312],[633,859,604,331]];
  // Scaled source coordinates in the transparent atlas. Each site has a distinct silhouette.
  const sites=[
    [[0,0,285]],[[3,0,339]],[[3,-87,175],[2,40,225]],[[4,0,298]],[[5,0,286]],
    [[3,-80,196],[0,75,232]],[[4,-42,234],[3,112,162]],[[2,0,249]],
    [[0,-52,228],[4,91,174]],[[5,-57,276],[2,90,187]]
  ];
  function obstacle(i,x,y,t){
    if(!sites[i]||x>1510||x< -310)return;
    for(const [type,dx,w] of sites[i]){
      const [a,b,r,h]=rects[type],height=h*w/r;
      c.save();c.translate(x+dx,y);
      if(i>=5)c.scale(-1,1);
      c.fillStyle="#00111ca0";c.beginPath();c.ellipse(0,0,w*.5,10,0,0,2*PI);c.fill();
      c.drawImage(hazards,a*960/1254,b*960/1254,r*960/1254,h*960/1254,-w/2,-height,w,height);
      if(type===2)glow(-w*.02,-height*.83,40,"255,42,12",.5+.4*cos(t*4));
      c.globalAlpha=.26;c.scale(1,-.23);
      c.drawImage(hazards,a*960/1254,b*960/1254,r*960/1254,h*960/1254,-w/2,-height,w,height);
      c.restore();
      for(let j=0;j<15;j++){
        const f=(t*.53+j*.17)%1;
        c.fillStyle="rgba(199,244,255,"+(.55*sin(f*PI))+")";
        c.fillRect(x+dx+w*(sin(j*24)*.49-.1*f),y+14*f-6,18,2.6);
      }
    }
  }
  function hole(x,y,k,age,t){
    // A ripped edge, exposed dark interior and a different fracture pattern per impact.
    const burst=1-clamp(age/1.16);
    c.save();c.translate(x,y);
    c.scale(1.04+.18*burst,1+.12*burst);
    glow(0,0,70,'255,83,8',.45+burst*.49);
    c.save();c.rotate([-.19,.21,-.09][k]);
    const contour=[];
    for(let i=0;i<28;i++){
      const a=i*PI/14,r=.84+.15*sin(4*i+1.7*k)+.11*cos(i*13+k);
      contour.push(43*r*cos(a),23*r*sin(a));
      if(i%4===0){
        const dir=sin(a);
        path([0,0,40*cos(a),19*dir,48*cos(a+.23),29*dir,65*cos(a),42*dir],null,'#220f0a',5);
        path([39*cos(a),19*dir-3,47*cos(a+.23),29*dir-3,61*cos(a),39*dir-3],null,'#ffd293',1.9);
      }
    }
    const rim=c.createLinearGradient(-14,-27,14,27);
    ['#fff7da','#b15816','#ffb035','#d8f6ff','#407481'].forEach((v,i)=>rim.addColorStop(i/4,v));
    const closed=[...contour,...contour.slice(0,2)];
    path(closed,'#100b09','#2e1710',11);path(closed,'#0b0c12',rim,6);
    path([-30,-7,-16,-16,-5,-9,10,-16,26,-9,12,-10,-4,-4,-19,-10],'#9a401e');
    path([-32,5,-18,10,1,9,11,14,28,6,16,18,-15,18],'#3d7991');
    c.restore();
    for(let j=0;j<10;j++){
      const p=(t*.47+j*.1)%1;
      c.fillStyle="rgba(29,27,29,"+(.52*(1-p))+")";c.beginPath();
      c.arc(-69*p+sin(j*4+t)*10,-13-115*p,6+15*p,0,2*PI);c.fill();
    }
    for(let i=0;i<4;i++){
      const spread=27+10*i+7*sin(t*6+k+i);
      c.beginPath();c.moveTo(-11+7*i,10);
      c.quadraticCurveTo(-spread,-4+sin(i+t)*9,-spread*1.23,64);
      c.strokeStyle=['#62cbffb5','#edffff','#74e2ff','#e3fcffb0'][i];c.lineWidth=3+i*.64;c.stroke();
    }
    for(let i=0;i<21;i++){
      const p=(i/21+t*1.66)%1;
      c.fillStyle=i%2?'#c3fcff':'#68ceff';
      c.beginPath();c.arc(-p*(52+sin(i*37)*34),11+56*p*p-17*p,1+i%3,0,PI*2);c.fill();
    }
    c.restore();
  }

  function sea(t,age,good,hit){
    const replay=event==="wreck";
    const step=replay?Math.min(2,Math.floor(age/3.15)):0;
    const hits=replay?step+1:damage;
    age-=step*3.15;
    const travel=good?ease(clamp(age/3.05)):1, pos=score-1+travel;
    const approach=hit?ease(clamp(age/.65))*(1-ease(clamp((age-.73)/1.12))):0;
    const after=hit?age-.6:99;
    const jolt=after>=0&&after<1.4?sin(after*19)*Math.exp(-3*after):0;
    const sink=hits===3?ease(clamp((age-2.46)/3.54)):0;
    const holes=hits-Number(after<0);
    const closeUp=hit?ease(clamp((age-.22)/.84))*(1-ease(clamp((age-(hits===3?2.49:1.82))/1.13))):0;
    c.save();
    c.translate(600,300);
    c.scale(1+.49*closeUp,1+.49*closeUp);
    c.translate(-600+114*closeUp,-300-87*closeUp);
    const offset=14+pos*122;
    // One continuous panorama. The water at the near edge rolls by much faster.
    c.drawImage(coast,offset,84,924,462,0,0,1200,600);
    for(let y=367;y<600;y+=3){
      const z=(y-364)/236;
      const dx=(sin(y*.22+t*1.8)+cos(y*.058-t*1.4))*(1+4*z);
      c.drawImage(coast,offset+dx,84+y*.77,924,2.4,0,y,1200,3.1);
    }
    for(let i=0;i<106;i++){
      const y=375+i*59%224,x=(i*191+26000-pos*(y-321)*4-t*17)%1300-50;
      c.fillStyle="rgba(163,231,248,"+(.16+.11*sin(i+t*2))+")";c.fillRect(x,y,10+i%34,2.3);
    }
    const moving=sin(PI*travel);
    const lastLeg=ease(clamp(pos-9));
    const x=376+178*approach+16*jolt+86*moving+lastLeg*418;
    const y=465-35*moving+sin(t*1.72)*4;
    const w=593-51*moving;
    const hazardX=952;
    const end=1-sink;
    c.save();c.translate(x,y);
    for(let i=0;i<75;i++){
      const phase=(i/75+t*.46)%1;
      c.fillStyle="rgba(255,192,90,"+(end*.54*(1-phase))+")";
      c.fillRect(-w*.45+(i*127)%(w*.82)+11*sin(i+t*4),phase*84,5+17*phase,3);
    }
    for(let i=0;i<106;i++){
      const p=(t*.62+pos*2+i/106)%1;
      c.fillStyle="rgba(200,247,255,"+(1-p)*.61*end+")";
      c.fillRect(-w*.4-240*p,3+sin(i*36)*p*29,17+p*23,2.6);
    }
    c.beginPath();c.rect(-570,-570,1140,574);c.clip();
    c.translate(0,holes*6+sink*365);
    c.rotate(.012*sin(t*2)+holes*.018+.113*jolt+sink*.92-.03*moving);
    c.scale(w/600,w/600);c.drawImage(boat,-300,-200,600,200);
    for(let i=0;i<holes;i++)hole(170-i*148,-55-i*3,i,i===hits-1?after:99,t);
    c.restore();
    for(let i=0;i<65;i++){
      const p=(i/65+t*1.32+pos*1.5)%1;
      c.fillStyle="rgba(211,252,255,"+((1-p)*.8*end)+")";
      c.beginPath();c.arc(x+w*.44-123*p,y+5-(17+30*moving)*4*p*(1-p)*(.5+.5*sin(i*28)),2+i%4,0,PI*2);c.fill();
    }
    // Pass on the far side of the obstacle, in front of the skyline.
    for(let i=0;i<10;i++){
      const d=i-pos;
      obstacle(i,hazardX+d*1300,490+sin(i*3)*10+63*Math.exp(-((d+.42)**2)/.045),t);
    }
    if(after>=0&&after<1.64){
      for(let i=0;i<190;i++){
        const p=clamp((after-(i%12)*.022)/1.3);
        if(p===0||p===1)continue;
        c.fillStyle=i%6?'rgba(205,243,255,'+(1-p)+')':'#ffbf67';
        c.beginPath();c.arc(818+sin(i*95)*218*p,466-4*p*(1-p)*(54+i%143),2+i%6,0,PI*2);c.fill();
      }
    }
    if(sink>.12){
      c.save();c.globalAlpha=clamp(sink*3);
      for(let i=0;i<4;i++){
        c.strokeStyle="rgba(195,230,248,"+(.55-.09*i)+")";c.lineWidth=3;
        c.beginPath();c.ellipse(391,465,131+i*63+sin(t*3)*18,10+i*8,0,0,PI*2);c.stroke();
      }
      c.translate(388+32*sin(t*.7),458+sin(t*3)*5);c.rotate(.13*sin(t));
      c.lineWidth=16;for(let i=0;i<8;i++){c.strokeStyle=i%2?'#ff5427':'#ffefd2';c.beginPath();c.ellipse(0,0,47,23,0,i*PI/4,(i+1)*PI/4);c.stroke()}
      c.restore();
    }
    c.restore();
    if(score===10&&age>2.25)for(let i=0;i<3;i++)firework(250+i*340,146+i%2*54,((age-2.25)*.54+i/3)%1);
  }

  function firework(x,y,p){
    c.save();c.globalAlpha=1-p;
    for(let i=0;i<44;i++){
      const a=i*2.4,r=(i%3*24+84)*Math.sqrt(p);
      path([x+r*cos(a),y+r*sin(a)+70*p*p,x+r*.91*cos(a),y+r*.91*sin(a)+70*p*p],null,i%2?"#ffe195":"#8fffee",3);
    }c.restore();
  }
  // Rays terminate at different walls, floor and ceiling, never all in the centre.
  const beams=[
    [83,114,1118,399],[1004,5,645,469],[1118,66,280,479],
    [210,5,500,481],[84,315,862,27],[1080,460,382,32],
    [85,180,368,477],[1114,249,804,475],[87,421,1111,340],[118,42,1118,152]
  ];
  function beam(b,i,t,cut,alert){
    const [x,y,ex,ey]=b,mx=x+(ex-x)*(1-cut),my=y+(ey-y)*(1-cut);
    if(cut<1){
      c.save();c.shadowColor="#ff122e";c.shadowBlur=17;
      path([x,y,mx,my],null,alert?"#ff3928cc":"#ff143598",alert?9:6);
      path([x,y,mx,my],null,"#ffb29e",2);c.restore();
      const p=(t*.31+i*.27)%1;
      glow(x+(mx-x)*p,y+(my-y)*p,14,"255,50,44",.87);
      if(cut>0)star(mx,my,44);
    }
    for(const [a,h] of [[x,y],[ex,ey]]){
      glow(a,h,22,cut===1?"32,242,205":"255,11,40",.92);
      c.fillStyle="#fff3cd";c.fillRect(a-3,h-3,6,6);
    }
  }
  function seal(age,t){
    const p=ease(clamp((age-.45)/1.8)),lock=ease(clamp((age-2.25)/.72));
    // Two searching beams, then a faceted glass vault with a gold lock.
    for(const dir of [-1,1]){
      const x=600+dir*455,dest=600+dir*(260*cos(age*3)*(1-p)+110);
      c.save();c.globalCompositeOperation="lighter";
      path([x-15,0,x+15,0,dest+110,490,dest-110,490],"rgba(239,48,31,"+(.13+.16*(1-p))+")");
      glow(x,34,127,"255,12,4",.53+.31*sin(4*t));c.restore();
    }
    c.save();c.translate(0,(p-1)*500);
    const shell=[285,436,285,201,390,83,810,83,915,201,915,436,285,436];
    const g=c.createLinearGradient(285,0,915,0);
    for(const [o,col] of [[0,'#ff684851'],[.15,'#ff141128'],[.21,'#ffffff53'],[.25,'#ffffff05'],[.8,'#fa110f22'],[1,'#ff8c7340']])g.addColorStop(o,col);
    path(shell,g,'#faac65',7);
    path([285,201,410,159,790,159,915,201],null,'#ffce9cbb',3);
    for(let x of [410,790])path([x,159,x,436],null,'#ffce9cbb',4);
    path([285,436,915,436],null,'#ff3d12',16);
    path([285,433,915,433],null,'#ffeead',4);
    c.restore();
    if(p===1){
      c.save();c.translate(600,416);c.scale(.85+.15*lock,.85+.15*lock);
      glow(0,0,140,'255,60,7',.73);
      c.strokeStyle="#ffe399";c.lineWidth=15;c.beginPath();c.arc(0,-30-(1-lock)*53,32,PI,2*PI);c.lineTo(32,-1-(1-lock)*53);c.stroke();
      path([-32,-30,-32,-7],null,"#ffe399",15);
      const gold=c.createLinearGradient(-60,-26,48,61);
      gold.addColorStop(0,'#fffabc');gold.addColorStop(.6,'#ce791a');gold.addColorStop(1,'#ffe78d');
      c.fillStyle=gold;c.fillRect(-57,-22,114,82);c.strokeStyle="#ffe8ab";c.lineWidth=4;c.strokeRect(-57,-22,114,82);
      c.fillStyle="#441511";c.beginPath();c.arc(0,8,12,0,PI*2);c.fill();c.fillRect(-6,13,12,25);c.restore();
    }
  }
  function vault(t,age,good,hit){
    c.drawImage(art,0,600,1200,600,0,0,1200,600);
    const win=score===10?ease(clamp((age-.85)/1.92)):0;
    const lift=win*(29+sin(t*1.8)*9);
    if(win){
      c.save();c.globalAlpha=win;c.translate(600,245);
      for(let i=0;i<44;i++){
        c.rotate(2*PI/44+(i===0?t*.09:0));
        const l=i%2?337:523;
        path([0,0,-18,l,21,l],i%3?"#ffd06120":"#81f6ff29");
      }
      for(let i=0;i<2;i++){
        c.strokeStyle=i?"#ffe0a0":"#92f6ff";c.lineWidth=i?3:1.5;
        c.beginPath();c.ellipse(0,0,389+i*28,204+i*16,-t*.18%PI*.04,0,PI*2);c.stroke();
      }
      glow(0,0,321,"102,208,255",.72);c.restore();
    }
    c.save();c.translate(600,275-lift);c.scale(1+win*.53,1+win*.53);c.translate(-600,-275);
    path([419,241,461,200,512,177,555,169,646,169,690,178,740,202,780,241,600,386]);c.closePath();c.clip();
    c.drawImage(art,0,600,1200,600,0,0,1200,600);
    c.globalCompositeOperation="lighter";
    const b=(t*.25%1)*650+285;
    path([b-60,140,b-2,140,b-150,410,b-220,410],"#cbfaff49");
    glow(613,256,160,"65,162,219",.14+.09*sin(t*2));c.restore();
    for(const [i,[x,y]] of [[536,176],[722,218],[596,377],[481,240],[647,250]].entries()){
      star(600+(x-600)*(1+.53*win),275+(y-275)*(1+.53*win)-lift,57*pow(.5+.5*cos(t*2+i*3.52),10));
    }
    beams.forEach((line,i)=>{
      let cut=i===score-1&&good?ease(clamp(age/1.05)):i<score?1:0;
      if(damage===3)cut=Math.max(cut,ease(clamp((age-.62)/1.26)));
      beam(line,i,t,cut,hit&&age<1);
    });
    if(win)for(let i=0;i<59;i++){
      const p=(age*.38+i/59)%1;
      star(600+cos(i*27)*p*610,230+sin(i*27)*p*337+p*p*82,22*(1-p)*win);
    }
    if(damage===3)seal(age,t);
  }

  function frame(now){
    requestAnimationFrame(frame);
    if(canvas.parentElement.hidden||!art.naturalWidth||!boat.naturalWidth||!coast.naturalWidth||!hazards.naturalWidth||now-last<32)return;
    last=now;
    const t=reduced?0:now/1000,age=reduced?14:(now-start)/1000;
    const hit=event==="bad"||event==="wreck",good=event==="good";
    if(mode)vault(t,age,good,hit);else sea(t,age,good,hit);
    if(hit&&age<.9){c.fillStyle="rgba(245,44,24,"+(.29*sin(PI*age/.9))+")";c.fillRect(0,0,1200,600)}
    if(reduced)last=Infinity;
  }
  requestAnimationFrame(frame);
  return (game,n,errors,action="")=>{mode=game;score=n;damage=errors;event=action;start=performance.now()-(action?0:6500);last=0};
})();
