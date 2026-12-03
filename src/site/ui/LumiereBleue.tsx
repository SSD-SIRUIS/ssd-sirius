"use client";

import { useEffect, useRef } from "react";

// Fond de lumière bleue animée (WebGL) : des voiles de lumière qui ondulent lentement.
// Une seule image fixe si l'appareil demande moins d'animations ; un dégradé CSS si WebGL manque.
const FRAG = `
precision highp float;
uniform vec2 r; uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r; vec2 p=uv*vec2(r.x/r.y,1.)*1.6;
  float s=t*.045;
  vec2 q=vec2(fbm(p+s),fbm(p+vec2(5.2,1.3)-s));
  vec2 w=vec2(fbm(p+3.*q+vec2(1.7,9.2)+s*1.3),fbm(p+3.*q+vec2(8.3,2.8)-s));
  float f=fbm(p+2.6*w);
  vec3 nuit=vec3(.016,.05,.17), bleu=vec3(.04,.36,1.), clair=vec3(.55,.75,1.);
  vec3 c=mix(nuit,bleu,smoothstep(.25,.85,f));
  c=mix(c,clair,smoothstep(.62,1.,f*w.x*1.4)*.55);
  c*=.75+.35*uv.y;
  float v=length(uv-.5); c*=1.-v*.55;
  gl_FragColor=vec4(c,1.);
}`;

export default function LumiereBleue({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    const vs = gl.createShader(gl.VERTEX_SHADER)!;
    gl.shaderSource(vs, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}");
    gl.compileShader(vs);
    const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
    gl.shaderSource(fs, FRAG);
    gl.compileShader(fs);
    const pr = gl.createProgram()!;
    gl.attachShader(pr, vs);
    gl.attachShader(pr, fs);
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "r");
    const uT = gl.getUniformLocation(pr, "t");
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Demi-résolution : la lumière est floue par nature, inutile de calculer chaque pixel.
    const taille = () => {
      const w = Math.max(1, Math.floor(canvas.clientWidth * 0.5));
      const hh = Math.max(1, Math.floor(canvas.clientHeight * 0.5));
      canvas.width = w;
      canvas.height = hh;
      gl.viewport(0, 0, w, hh);
      gl.uniform2f(uR, w, hh);
    };
    taille();
    const ro = new ResizeObserver(taille);
    ro.observe(canvas);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    let id = 0;
    const debut = performance.now() - 20000;
    const dessiner = (now: number) => {
      if (visible) {
        gl.uniform1f(uT, (now - debut) / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (!reduit) id = requestAnimationFrame(dessiner);
    };
    id = requestAnimationFrame(dessiner);
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
      io.disconnect();
    };
  }, []);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`h-full w-full bg-[radial-gradient(120%_80%_at_50%_10%,#0a5cff_0%,#061a4d_55%,#020617_100%)] ${className}`}
    />
  );
}
