"use client"

import { useEffect, useRef } from "react"

const OPENING = 1700

const VERTEX = "attribute vec2 a; void main() { gl_Position = vec4(a, 0, 1); }"
// A pearl slab. One crack climbs from the lower left to the upper right, between the two names.
const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float scale;
uniform float open;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = .5, s = 0.;
  for (int i = 0; i < 6; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; }
  return s;
}
// Straight runs between sharp corners, the way stone breaks.
float jag(float x, float k) {
  float i = floor(x), f = x - i;
  return mix(hash(vec2(i, k)), hash(vec2(i + 1., k)), f) - .5;
}
float broken(float x, float k) {
  return jag(x * 5., k) * .5 + jag(x * 13., k + 1.) * .26 + jag(x * 34., k + 2.) * .11 + jag(x * 90., k + 3.) * .045;
}
float path(float x) { return mix(CRACK_FROM, CRACK_TO, x) + broken(x * size.x / size.y, 7.) * .15; }

void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 u = px / size;
  float aspect = size.x / size.y;
  vec2 p = vec2(u.x * aspect, u.y);

  vec2 q = mat2(.86, .5, -.5, .86) * p;
  float warp = fbm(q * 1.4 + 4.);
  float cloud = fbm(vec2(q.x * .9, q.y * 2.4) + warp * 1.6);
  vec3 c = mix(vec3(.80, .825, .855), vec3(.945, .955, .966), smoothstep(.26, .64, cloud));
  float vein = abs(sin((q.y * 2.3 + (warp - .5) * 3.2) * 1.7 + .6));
  c -= vec3(.075, .066, .058) * exp(-vein * 8.) * smoothstep(.3, .65, fbm(q * 2. + 20.));

  float e = 1.5 / size.x;
  float y = path(u.x);
  float slope = (path(u.x + e) - path(u.x - e)) / (2. * e) / aspect;
  float d = (u.y - y) * size.y / sqrt(1. + slope * slope) / scale;
  float width = (.5 + 1.7 * noise(vec2(u.x * 9., 3.))) * smoothstep(0., .05, open - u.x);
  float drawn = step(u.x, open);
  // The upper face drops slightly, so its edge shades the lower one.
  float wide = (u.y - mix(CRACK_FROM, CRACK_TO, u.x) - (noise(vec2(u.x * aspect * 2.6, 1.)) - .5) * .05) * size.y / scale;
  c -= vec3(.055, .05, .045) * exp(-wide * wide / 3600.) * smoothstep(0., .3, open - u.x);
  c -= vec3(.16, .148, .135) * exp(-max(d, 0.) / 5.) * step(0., d) * drawn;
  c = mix(c, vec3(.985), .7 * smoothstep(2., .4, abs(d + width + .8)) * drawn);
  c = mix(c, vec3(.10, .12, .145), smoothstep(width + .7, width - .3, abs(d)) * drawn);

  for (int i = 0; i < 4; i++) {
    float k = float(i);
    float from = i == 0 ? .17 : i == 1 ? .43 : i == 2 ? .64 : .86;
    float run = i == 0 ? .16 : i == 1 ? .13 : i == 2 ? .20 : .10;
    float fall = i == 0 ? .55 : i == 1 ? -1.15 : i == 2 ? .30 : -.9;
    float t = (u.x - from) / run;
    if (t < 0. || t > 1.) continue;
    float by = path(from) + (u.x - from) * aspect * fall + (broken(u.x * aspect * 1.4, 20. + k * 5.) - broken(from * aspect * 1.4, 20. + k * 5.)) * .13;
    float bd = abs(u.y - by) * size.y / scale / sqrt(1. + fall * fall);
    float show = smoothstep(0., .12, open - u.x) * (1. - t);
    c -= vec3(.07, .064, .058) * exp(-bd / 9.) * show;
    c = mix(c, vec3(.30, .335, .375), smoothstep(1.15, .1, bd / (.35 + .65 * (1. - t))) * show * .85);
  }

  c *= 1.03 - .10 * length(u - vec2(.3, .2));
  c += (hash(px * .713) - .5) * .02;
  gl_FragColor = vec4(c, 1);
}`

/** The cracked pearl slab behind the name. It breaks once on load, then stays still. */
export function Stone() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = canvas.current
    const gl = element?.getContext("webgl", { antialias: false, preserveDrawingBuffer: true })
    // Without WebGL the plain pearl background stays.
    if (!element || !gl) return

    const program = gl.createProgram()!
    const source = FRAGMENT.replaceAll("CRACK_FROM", ".73").replaceAll("CRACK_TO", ".36")
    for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, source]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, code)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const corner = gl.getAttribLocation(program, "a")
    gl.enableVertexAttribArray(corner)
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
    const size = gl.getUniformLocation(program, "size")
    const scale = gl.getUniformLocation(program, "scale")
    const open = gl.getUniformLocation(program, "open")

    let opened = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1.2 : 0
    let started = 0
    let frame = 0
    function draw(now: number) {
      started ||= now
      if (opened < 1.2) opened = 1.2 * (1 - Math.pow(1 - Math.min(1, (now - started) / OPENING), 3))
      gl!.uniform1f(open, opened)
      gl!.drawArrays(gl!.TRIANGLES, 0, 3)
      frame = opened < 1.2 ? requestAnimationFrame(draw) : 0
    }
    const resize = new ResizeObserver(([entry]) => {
      const ratio = Math.min(2, devicePixelRatio || 1)
      element.width = Math.round(entry.contentRect.width * ratio)
      element.height = Math.round(entry.contentRect.height * ratio)
      gl.viewport(0, 0, element.width, element.height)
      gl.uniform2f(size, element.width, element.height)
      gl.uniform1f(scale, ratio)
      frame ||= requestAnimationFrame(draw)
    })
    resize.observe(element)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
    }
  }, [])

  return <canvas ref={canvas} className="stone" aria-hidden="true" />
}
