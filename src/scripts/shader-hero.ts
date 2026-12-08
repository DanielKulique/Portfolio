/** Original procedural WebGL2 torus; progressively enhanced with static fallback. */
const vertexShader = "#version 300 es\nin vec2 position;\nvoid main(){gl_Position=vec4(position,0.,1.);}";
const fragmentShader = "#version 300 es\nprecision highp float;\nuniform vec2 resolution;\nuniform vec2 cursor;\nuniform float time;\nuniform float lightTheme;\nout vec4 color;\nmat3 rotX(float a){float s=sin(a),c=cos(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}\nmat3 rotY(float a){float s=sin(a),c=cos(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}\nfloat scene(vec3 p){\n vec3 q=rotY(time*.14+cursor.x*.4)*rotX(1.0+cursor.y*.28)*p;\n return length(vec2(length(q.xz)-.8,q.y))-.25\n +.015*sin(11.*atan(q.z,q.x)+time*.5)*cos(q.y*17.);\n}\nvec3 normal(vec3 p){\n float e=.002;\n return normalize(vec3(scene(p+vec3(e,0,0))-scene(p-vec3(e,0,0)),\n scene(p+vec3(0,e,0))-scene(p-vec3(0,e,0)),\n scene(p+vec3(0,0,e))-scene(p-vec3(0,0,e))));\n}\nvoid main(){\n vec2 uv=(gl_FragCoord.xy*2.-resolution)/min(resolution.x,resolution.y);\n vec3 eye=vec3(0,0,3.6),ray=normalize(vec3(uv*.95,-2.1)),p=eye;\n float t=0.;\n bool hit=false;\n for(int i=0;i<56;i++){\n   p=eye+ray*t;\n   float d=scene(p);\n   if(d<.002){hit=true;break;}\n   t+=max(d*.8,.008);\n   if(t>7.)break;\n }\n if(!hit){\n   color=vec4(.08,.42,.73,.045*exp(-3.*dot(uv,uv)));\n   return;\n }\n vec3 n=normal(p),view=normalize(eye-p),key=normalize(vec3(-.55,.85,1.1));\n float diffuse=max(dot(n,key),0.);\n float rim=pow(1.-max(dot(n,view),0.),2.5);\n float spec=pow(max(dot(reflect(-key,n),view),0.),44.);\n vec3 blue=mix(vec3(.02,.17,.36),vec3(.07,.3,.58),lightTheme);\n vec3 violet=mix(vec3(.22,.18,.49),vec3(.32,.22,.54),lightTheme);\n vec3 base=mix(blue,violet,.3+.25*sin(p.y*5.+p.x*3.));\n vec3 rgb=base*(.48+.95*diffuse)+vec3(.17,.73,.95)*rim*.8+vec3(.95)*spec*.65;\n color=vec4(min(rgb,vec3(1.)),1.);\n}";

function compile(gl: WebGL2RenderingContext, kind: number, source: string) {
  const shader = gl.createShader(kind);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  console.warn('Decorative shader unavailable:', gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
}

function mount() {
  const canvas = document.querySelector<HTMLCanvasElement>('.shader-canvas');
  const stage = canvas?.closest<HTMLElement>('.shader-visual');
  if (!canvas || !stage) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 800px)');
  if (reduced.matches || compact.matches) return;
  const gl = canvas.getContext('webgl2', {alpha:true, depth:false, antialias:false, powerPreference:'low-power'});
  if (!gl) return;
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexShader);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader);
  if (!vertex || !fragment) return;
  const program = gl.createProgram();
  if (!program) return;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  const buffer = gl.createBuffer();
  if (!buffer) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
  gl.useProgram(program);
  const position = gl.getAttribLocation(program,'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const resolution = gl.getUniformLocation(program,'resolution');
  const cursor = gl.getUniformLocation(program,'cursor');
  const time = gl.getUniformLocation(program,'time');
  const lightTheme = gl.getUniformLocation(program,'lightTheme');
  let x=0,y=0,sx=0,sy=0,frame=0,last=0,visible=true,failed=false;
  const started=performance.now();
  function resize(){
    const rect=stage!.getBoundingClientRect();
    const dpr=Math.min(devicePixelRatio||1,1.3);
    const w=Math.max(1,Math.floor(rect.width*dpr)), h=Math.max(1,Math.floor(rect.height*dpr));
    if(canvas!.width!==w||canvas!.height!==h){
      canvas!.width=w;canvas!.height=h;gl!.viewport(0,0,w,h);
    }
  }
  function pause(){if(frame)cancelAnimationFrame(frame);frame=0;}
  function draw(now:number){
    frame=0;
    if(!visible||document.hidden||reduced.matches||compact.matches||failed)return;
    if(now-last>33){
      last=now;resize();
      sx+=(x-sx)*.06; sy+=(y-sy)*.06;
      gl!.uniform2f(resolution,canvas!.width,canvas!.height);
      gl!.uniform2f(cursor,sx,sy);
      gl!.uniform1f(time,(now-started)/1000);
      gl!.uniform1f(lightTheme,document.documentElement.dataset.theme==='light'?1:0);
      gl!.drawArrays(gl!.TRIANGLES,0,6);
      canvas!.classList.add('is-ready');
    }
    frame=requestAnimationFrame(draw);
  }
  function resume(){if(!frame&&!failed&&!document.hidden&&visible&&!reduced.matches&&!compact.matches)frame=requestAnimationFrame(draw);}
  stage.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const r=stage.getBoundingClientRect();
    x=(e.clientX-r.left)/r.width*2-1;
    y=(e.clientY-r.top)/r.height*2-1;
  });
  stage.addEventListener('pointerleave',()=>{x=0;y=0;});
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0]?.isIntersecting??false;
    if(visible)resume();else pause();
  });
  observer.observe(stage);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else resume();});
  reduced.addEventListener('change',()=>{if(reduced.matches){pause();canvas.classList.remove('is-ready');}else resume();});
  compact.addEventListener('change',()=>{if(compact.matches)pause();else resume();});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;canvas.classList.remove('is-ready');pause();});
  resume();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
else mount();
