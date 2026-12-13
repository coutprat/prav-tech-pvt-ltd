"use client";

import { useEffect, useRef } from "react";

/**
 * The sky behind the whole site: curtains of aurora in warm gold and
 * copper, drawn by one fragment shader on a half-resolution canvas.
 *
 * It leans toward the pointer and drifts in hue as the page scrolls. Without
 * WebGL, or for a reader who asked for less motion, the CSS gradient on
 * `.aurora` is the picture and this component draws nothing.
 */

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uScroll;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(17.,9.);a*=.5;}return v;}

vec3 palette(float t){
  vec3 teal=vec3(.88,.68,.33),blue=vec3(.76,.50,.31),violet=vec3(.91,.84,.69),rose=vec3(.93,.55,.36);
  t=fract(t);
  if(t<.33)return mix(teal,blue,t/.33);
  if(t<.66)return mix(blue,violet,(t-.33)/.33);
  return mix(violet,mix(rose,teal,.5),(t-.66)/.34);
}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  vec3 col=mix(vec3(.026,.026,.027),vec3(.044,.042,.040),smoothstep(0.,1.,uv.y));

  float t=uTime*.06;
  for(int i=0;i<4;i++){
    float fi=float(i);
    float x=p.x*(1.1+fi*.35)+t*(.6+fi*.25)+fi*3.7+(uMouse.x-.5)*.35;
    float wave=fbm(vec2(x*1.3,t*.9+fi*11.))-.5;
    float base=-.42+fi*.2+wave*.55-(uMouse.y-.5)*.12;
    float y=p.y-base;
    float edge=smoothstep(-.03,.02,y);
    float fall=exp(-max(y,0.)*(2.6+fi*.5));
    float rays=.45+.55*fbm(vec2(x*9.+wave*4.,t*2.+fi));
    rays*=.6+.4*noise(vec2(x*40.,t*6.));
    float a=edge*fall*rays;
    vec3 c=palette(.08+fi*.17+uScroll*.55+y*.35);
    col+=c*a*(.2-fi*.03); // kept low: gold light on black, not a sepia sky
  }

  float d=distance(uv,uMouse);
  col+=palette(uScroll*.55+.2)*exp(-d*d*9.)*.08;

  vec2 sp=gl_FragCoord.xy;
  float s=hash(floor(sp));
  float star=step(.9988,s)*(.5+.5*sin(uTime*2.+s*90.));
  col+=vec3(star)*.8*smoothstep(.2,.9,uv.y);

  col*=1.-.55*pow(length(uv-.5)*1.25,2.2);
  col=1.-exp(-col*1.55);
  col+=(hash(gl_FragCoord.xy+uTime)-.5)/255.;
  gl_FragColor=vec4(col,1.);
}`;

export function Aurora() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uScroll = gl.getUniformLocation(prog, "uScroll");

    // The picture is soft by nature, so half resolution is invisible and
    // costs a quarter of the fill.
    const SCALE = 0.5;
    const resize = () => {
      const w = Math.max(2, Math.round(window.innerWidth * SCALE));
      const h = Math.max(2, Math.round(window.innerHeight * SCALE));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    resize();

    const target = { x: 0.6, y: 0.7 };
    const mouse = { x: 0.6, y: 0.7 };
    let scroll = 0;
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX / window.innerWidth;
      target.y = 1 - e.clientY / window.innerHeight;
    };

    let raf = 0;
    let running = false;
    const start = performance.now();
    const draw = () => {
      mouse.x += (target.x - mouse.x) * 0.04;
      mouse.y += (target.y - mouse.y) * 0.04;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scroll += (window.scrollY / max - scroll) * 0.06;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (performance.now() - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uScroll, scroll);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };
    const play = () => {
      if (running || reduce) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const onVis = () => (document.hidden ? stop() : play());
    const onResize = () => {
      resize();
      if (reduce) draw();
    };

    draw();
    canvas.dataset.on = "true";
    play();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div className="aurora" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
