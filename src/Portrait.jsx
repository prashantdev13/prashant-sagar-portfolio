import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const dot = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.55, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) }
const A = [.24, .88, 1], B = [.93, .92, .89]
const mix = t => A.map((v, i) => v + (B[i] - v) * t)

const fromImage = src => new Promise((res, rej) => {
  const im = new Image()
  im.onload = () => {
    const w = 220, h = Math.round(w * im.height / im.width), c = document.createElement('canvas')
    c.width = w; c.height = h
    const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h)
    const d = g.getImageData(0, 0, w, h).data, P = [], K = [], s = 5.6 / h
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4; if (d[i + 3] < 60) continue
      P.push((x - w / 2) * s, (h / 2 - y) * s, (Math.random() - .5) * .2)
      K.push(...mix((d[i] + d[i + 1] + d[i + 2]) / 765))
    }
    res({ P: Float32Array.from(P), K: Float32Array.from(K) })
  }
  im.onerror = rej; im.src = src
})

const fromKnot = () => {
  const p = new THREE.TorusKnotGeometry(1.7, .55, 260, 28).attributes.position.array, K = []
  for (let i = 0; i < p.length; i += 3) K.push(...mix((p[i + 1] + 2.3) / 4.6))
  return { P: Float32Array.from(p), K: Float32Array.from(K) }
}

export default function Portrait() {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches
    let raf, vis = true, dead = false, r
    try { r = new THREE.WebGLRenderer({ alpha: true, antialias: true }) } catch { return }
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(el.clientWidth, el.clientHeight); el.appendChild(r.domElement)
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, .1, 100)
    cam.position.z = 8
    const m = { nx: 9, ny: 9 }, v = new THREE.Vector3()
    const mv = e => { const b = el.getBoundingClientRect(); m.nx = ((e.clientX - b.left) / b.width) * 2 - 1; m.ny = -((e.clientY - b.top) / b.height) * 2 + 1 }
    addEventListener('pointermove', mv)
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting }); io.observe(el)
    const ro = new ResizeObserver(() => { r.setSize(el.clientWidth, el.clientHeight); cam.aspect = el.clientWidth / el.clientHeight; cam.updateProjectionMatrix() }); ro.observe(el)
    const base = import.meta.env.BASE_URL
    fromImage(base + 'images/me.png').catch(fromKnot).then(({ P, K }) => {
      if (dead) return
      const pos = P.map(x => reduce ? x : x + (Math.random() - .5) * 12), geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(K, 3))
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: .06, map: dot(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
      sc.add(pts)
      const loop = t => {
        raf = requestAnimationFrame(loop); if (!vis) return
        v.set(m.nx, m.ny, .5).unproject(cam).sub(cam.position).normalize()
        const k = -cam.position.z / v.z, mx = cam.position.x + v.x * k, my = cam.position.y + v.y * k
        for (let i = 0; i < pos.length; i += 3) {
          const dx = pos[i] - mx, dy = pos[i + 1] - my, d = dx * dx + dy * dy
          if (d < 1.4 && !reduce) { const f = (1.4 - d) * .08, l = Math.sqrt(d) || 1; pos[i] += dx / l * f; pos[i + 1] += dy / l * f }
          pos[i] += (P[i] - pos[i]) * .05; pos[i + 1] += (P[i + 1] - pos[i + 1]) * .05; pos[i + 2] += (P[i + 2] - pos[i + 2]) * .05
        }
        geo.attributes.position.needsUpdate = true
        pts.rotation.y += (m.nx * .25 - pts.rotation.y) * .05; pts.rotation.x += (-m.ny * .12 - pts.rotation.x) * .05
        pts.scale.setScalar(1 + Math.sin(t / 1500) * .012)
        r.render(sc, cam)
      }
      loop(0)
    })
    return () => { dead = true; cancelAnimationFrame(raf); removeEventListener('pointermove', mv); io.disconnect(); ro.disconnect(); r.dispose(); r.domElement.remove() }
  }, [])
  return <div className="portrait" ref={ref} />
}
