/* =========================================================
   DEPTH PARALLAX: a photo with a depth map moves like a little 3D scene.
   Each picture gets a WebGL canvas in front of it. Every pixel is shifted
   by the cursor's offset from the centre of the screen, scaled by how near
   that pixel is (depth map: white = near, black = far), so the laptop slides
   one way and the background the other. With no mouse (phones), or once the
   cursor has rested a while, the pictures sway slowly on their own.

   Depth maps: assets/work/depth/<name>.depth.png, one per picture in assets/work/.
   They were made once, ahead of time, with a depth-estimation model; nothing
   estimates depth in the visitor's browser.

   Use:  const d = Depth.attach(img, { strength, skip })   // null without WebGL, a depth map or with reduced motion
         d.canvas                       // the canvas drawn in front of the img (style it like the img)
         d.swap(src)                    // cross-fade to another picture (and its depth map)
   ========================================================= */
window.Depth = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const STRENGTH = 0.045 // how far (in picture widths) the nearest pixels travel at the screen's edge

  // assets/work/replyplex-wide.webp -> assets/work/depth/replyplex-wide.depth.png
  const depthOf = (src) => {
    const m = /^(.*assets\/work\/)([^/?#]+)\.(?:webp|jpe?g|png)(?:[?#].*)?$/.exec(src || '')
    return m ? `${m[1]}depth/${m[2]}.depth.png` : null
  }

  /* ---------- the pointer, as -1..1 from the centre of the screen ---------- */
  const target = { x: 0, y: 0 }
  const now = { x: 0, y: 0 }
  let lastMove = -1e9
  const fine = matchMedia('(pointer: fine)').matches
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    target.x = (e.clientX / innerWidth) * 2 - 1
    target.y = (e.clientY / innerHeight) * 2 - 1
    lastMove = performance.now()
  }, { passive: true })

  /* ---------- shader ---------- */
  const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'
  const FRAG = `precision mediump float;
varying vec2 v;
uniform sampler2D i0,d0,i1,d1;
uniform vec2 s0,s1,off;
uniform float mixv,k;
vec4 look(sampler2D img,sampler2D dep,vec2 s){
  vec2 uv=(v-.5)*s+.5;
  // find the pixel that lands here: a few steps of p = uv - off*(depth(p)-.5)*k
  vec2 p=uv;
  for(int n=0;n<4;n++){p=uv-off*(texture2D(dep,p).r-.5)*k;}
  return texture2D(img,clamp(p,0.,1.));
}
void main(){
  vec4 a=look(i0,d0,s0);
  gl_FragColor=mixv>0.?mix(a,look(i1,d1,s1),mixv):a;
}`

  const load = (src) => new Promise((res, rej) => {
    const im = new Image()
    im.decoding = 'async'
    im.onload = () => res(im)
    im.onerror = rej
    im.src = src
  })

  const items = new Set()

  function attach(img, opts = {}) {
    if (reduced || !img) return null
    const dsrc = depthOf(img.getAttribute('src'))
    if (!dsrc) return null
    const canvas = document.createElement('canvas')
    canvas.className = 'depth-cv'
    canvas.setAttribute('aria-hidden', 'true')
    const gl = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false, alpha: true })
    if (!gl) return null

    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    const prog = gl.createProgram()
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = {}
    ;['i0', 'd0', 'i1', 'd1', 's0', 's1', 'off', 'mixv', 'k'].forEach((n) => (u[n] = gl.getUniformLocation(prog, n)))
    ;['i0', 'd0', 'i1', 'd1'].forEach((n, i) => gl.uniform1i(u[n], i))
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)

    const tex = () => {
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      return t
    }
    const T = [tex(), tex(), tex(), tex()] // picture 0, depth 0, picture 1, depth 1
    const put = (unit, im) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, T[unit]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im) }

    const it = {
      img, canvas, gl, u, ready: false, dirty: true, visible: true, mixv: 0,
      ar: [1, 1], // picture aspect ratios in slot 0 and 1
      strength: opts.strength || STRENGTH,
      skip: opts.skip, // () => true while the picture can't be seen anyway: no drawing then
      swapping: null,
    }
    // the browser keeps only ~16 WebGL contexts across all its pages (more with several copies of the
    // site open side by side) and takes the oldest back: then drop the canvas and show the photo again
    canvas.addEventListener('webglcontextlost', () => {
      it.ready = false
      items.delete(it)
      canvas.remove()
      img.style.visibility = ''
    })

    // object-fit: cover, then the safety zoom
    const scale = (ar) => {
      // enlarged only by what the strongest shift needs, so edges never show and almost nothing is cut
      const z = 1 - it.strength
      const ca = canvas.width / Math.max(1, canvas.height)
      return ar > ca ? [(ca / ar) * z, z] : [z, (ar / ca) * z]
    }
    it.draw = (off) => {
      if (!it.ready || !canvas.width) return
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2fv(u.s0, scale(it.ar[0]))
      gl.uniform2fv(u.s1, scale(it.ar[1]))
      gl.uniform2f(u.off, off.x, -off.y) // texture y runs up
      gl.uniform1f(u.k, it.strength)
      gl.uniform1f(u.mixv, it.mixv)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    Promise.all([load(img.currentSrc || img.src), load(dsrc)]).then(([a, b]) => {
      put(0, a); put(1, b)
      it.ar[0] = a.naturalWidth / a.naturalHeight
      it.ready = true
      it.dirty = true
      canvas.classList.add('is-on') // fades in over the img (css), then the img steps aside;
      setTimeout(() => (img.style.visibility = 'hidden'), 450) // it stays for layout and as the fallback
    }).catch(() => { canvas.remove(); img.style.visibility = '' })

    it.swap = (src) => {
      const ds = depthOf(src)
      if (!ds || !it.ready) { img.src = src; return }
      const token = (it.swapping = {})
      Promise.all([load(src), load(ds)]).then(([a, b]) => {
        if (it.swapping !== token) return
        put(2, a); put(3, b)
        it.ar[1] = a.naturalWidth / a.naturalHeight
        const t0 = performance.now()
        const step = () => {
          if (it.swapping !== token) return
          const p = Math.min(1, (performance.now() - t0) / 800)
          it.mixv = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2
          it.dirty = true
          if (p < 1) return requestAnimationFrame(step)
          // the new picture becomes slot 0
          put(0, a); put(1, b)
          it.ar[0] = it.ar[1]
          it.mixv = 0
          img.src = src
          it.swapping = null
        }
        requestAnimationFrame(step)
      }).catch(() => {})
    }

    const sizeIt = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
      if (!w || !h) return
      // re-allocating the canvas is costly and wipes it, so only do it when the shape changes or the
      // size moves a fair way; in between CSS stretches the canvas (the hero tile grows every frame
      // while it flies into the work photo, at the same 4:5 shape)
      const sameShape = Math.abs(w / h - canvas.width / Math.max(1, canvas.height)) < 0.02
      const ratio = w / Math.max(1, canvas.width)
      if (sameShape && ratio > 0.8 && ratio < 1.25) return
      canvas.width = w
      canvas.height = h
      if (it.ready) it.draw(now)
      else it.dirty = true
    }
    new ResizeObserver(sizeIt).observe(canvas)
    new IntersectionObserver(([e]) => { it.visible = e.isIntersecting; it.dirty = true }).observe(canvas)
    it.sizeIt = sizeIt

    img.after(canvas)
    items.add(it)
    start()
    return { canvas, swap: it.swap }
  }

  /* ---------- one loop for every picture ---------- */
  let running = false
  let lastT = 0
  const drawn = { x: 9, y: 9 }
  function start() {
    if (running) return
    running = true
    requestAnimationFrame(frame)
  }
  function frame(t) {
    requestAnimationFrame(frame)
    if (document.hidden) return
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016
    lastT = t
    // a resting cursor (or no mouse at all) hands over to a slow sway
    const idle = !fine || t - lastMove > 4000
    const goal = idle
      ? { x: Math.sin(t / 1900) * 0.55, y: Math.cos(t / 2600) * 0.35 }
      : target
    const ease = 1 - Math.exp(-dt * (idle ? 1.5 : 5))
    now.x += (goal.x - now.x) * ease
    now.y += (goal.y - now.y) * ease
    const moved = Math.abs(now.x - drawn.x) + Math.abs(now.y - drawn.y) > 0.0005
    if (moved) { drawn.x = now.x; drawn.y = now.y }
    items.forEach((it) => {
      if (!it.canvas.isConnected) { items.delete(it); return }
      if (!it.visible || !(moved || it.dirty)) return
      if (it.skip && it.skip()) { it.dirty = true; return } // drawn again the moment it shows
      it.sizeIt()
      it.draw(now)
      it.dirty = false
    })
  }

  return { attach, depthOf }
})()
