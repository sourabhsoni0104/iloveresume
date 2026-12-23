import { useEffect, useRef } from 'react'

const FRAG = `precision mediump float;uniform vec2 r;uniform float t;uniform vec3 m;uniform vec3 c[5];
void main(){vec2 u=gl_FragCoord.xy/r,p=u;p.x*=min(r.x/r.y,2.2);vec2 q=m.xy;q.x*=min(r.x/r.y,2.2);
vec2 d=p-q;p+=d*m.z*exp(-7.*dot(d,d));p*=1.25;
for(int i=1;i<5;i++){float n=float(i);p.x+=.55/n*sin(n*1.6*p.y+t+n*1.3);p.y+=.5/n*cos(n*1.4*p.x+t*.8+n*2.1);}
vec3 k=mix(c[0],c[1],smoothstep(-.7,.8,sin(p.x*1.3)));
k=mix(k,c[2],smoothstep(-.1,1.,sin(p.y*1.7+1.)));
k=mix(k,c[3],smoothstep(.1,1.,cos(p.x*1.1+p.y*1.4)));
k=mix(k,c[4],smoothstep(.35,1.,sin(p.y*1.2-p.x*1.6+2.)));
gl_FragColor=vec4(k,1.);}`

const parse = (list) => list.flatMap((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255))

/** A slow, flowing colour field that leans away from the pointer and melts to new colours. Without WebGL the CSS background shows. */
export default function Fluid({ colors }) {
  const canvas = useRef(null)
  const goal = useRef([])
  const wake = useRef(() => {})
  const key = colors.join()
  useEffect(() => { goal.current = parse(key.split(',')); wake.current() }, [key])
  useEffect(() => {
    const el = canvas.current
    const gl = el.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) { el.hidden = true; return }
    const program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { el.hidden = true; return }
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(program, 'a')
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    const [R, T, M, C] = ['r', 't', 'm', 'c'].map((n) => gl.getUniformLocation(program, n))
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const now = [...goal.current], mouse = [.7, .5, 0], aim = [.7, .5, 0]
    let seen = true, last = 0, time = 12, raf = 0
    const draw = () => {
      gl.uniform2f(R, el.width, el.height); gl.uniform1f(T, time); gl.uniform3fv(M, mouse); gl.uniform3fv(C, now)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const go = () => { if (!raf && !still.matches) raf = requestAnimationFrame(frame) }
    const frame = (ms) => {
      raf = 0
      if (!seen || document.hidden) return
      const dt = Math.min((ms - last) / 1000, .1)
      if (dt >= .03) {
        last = ms; time += dt * .16; aim[2] *= .985
        for (let i = 0; i < 3; i++) mouse[i] += (aim[i] - mouse[i]) * .07
        for (let i = 0; i < 15; i++) now[i] += (goal.current[i] - now[i]) * .06
        draw()
      }
      go()
    }
    wake.current = () => { if (still.matches) { now.splice(0, 15, ...goal.current); draw() } else go() }
    const size = new ResizeObserver(() => {
      el.width = Math.max(2, el.clientWidth * .4 | 0); el.height = Math.max(2, el.clientHeight * .4 | 0)
      gl.viewport(0, 0, el.width, el.height); draw(); go()
    })
    const sight = new IntersectionObserver((e) => { seen = e[0].isIntersecting; go() })
    const move = (e) => {
      const b = el.getBoundingClientRect()
      aim[0] = (e.clientX - b.left) / b.width; aim[1] = 1 - (e.clientY - b.top) / b.height; aim[2] = 1.1
    }
    size.observe(el); sight.observe(el)
    addEventListener('pointermove', move, { passive: true }); document.addEventListener('visibilitychange', go)
    return () => {
      cancelAnimationFrame(raf); raf = 1; size.disconnect(); sight.disconnect(); wake.current = () => {}
      removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', go)
    }
  }, [])
  return <canvas ref={canvas} className="fluid" aria-hidden="true" />
}
