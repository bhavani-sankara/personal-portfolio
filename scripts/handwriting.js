;(() => {
  'use strict'
  const site = window.InkPortfolio

  const { strokes } = site.artwork
  const clamp = (x) => Math.max(0, Math.min(1, x)),
    mix = (a, b, t) => a + (b - a) * t,
    dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
  function rect(el) {
    const r = el.getBoundingClientRect()
    return {
      x: r.x,
      y: r.y + scrollY,
      w: r.width,
      h: r.height,
      c: r.x + r.width / 2,
      m: r.y + scrollY + r.height / 2,
    }
  }

  // Draw a diagonal nib imprint plus a hairline for strokes parallel to the nib.
  function nib(c, a, b, width, color) {
    const k = width * 0.35355,
      [x, y] = a,
      [u, v] = b
    c.fillStyle = c.strokeStyle = color
    c.beginPath()
    c.moveTo(x + k, y - k)
    c.lineTo(u + k, v - k)
    c.lineTo(u - k, v + k)
    c.lineTo(x - k, y + k)
    c.fill()
    c.lineWidth = 1.6
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
  }
  // Interpolate the pen strokes, slowing down at tighter turns.
  function curve(P) {
    const pts = [P[0]],
      cost = [0]
    let angle
    for (let i = 1; i < P.length; i++) {
      const n = Math.ceil(dist(P[i - 1], P[i]) * 1.4)
      for (let j = 1; j <= n; j++) {
        const t = j / n,
          p = [0, 1].map((k) => {
            const [a, b, c, d] = [P[i - 2] || P[0], P[i - 1], P[i], P[i + 1] || P[i]].map(
              (q) => q[k],
            )
            return (
              b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - a - 3 * c + d)))
            )
          })
        const a = pts.at(-1),
          r = Math.atan2(p[1] - a[1], p[0] - a[0])
        cost.push(cost.at(-1) + dist(a, p) * (1 + 9 * Math.acos(Math.cos(r - (angle ?? r)))))
        angle = r
        pts.push(p)
      }
    }
    return { pts, cost, next: 1 }
  }

  function createWriter(word, firstInk) {
    const ctx = word.getContext('2d')
    const curves = strokes.map(curve)
    function draw(i, t) {
      const { pts, cost } = curves[i],
        w = i === 3 ? 5 : 13
      function blob([x, y], r) {
        ctx.fillStyle = firstInk
        ctx.beginPath()
        ctx.arc(x, y, r, 0, 7)
        ctx.fill()
      }
      let j = curves[i].next
      if (j === 1 && i !== 2) blob(pts[0], w * 0.32)
      while (j < pts.length && cost[j] <= t * cost.at(-1)) {
        nib(ctx, pts[j - 1], pts[j], w, firstInk)
        j++
      }
      if (t === 1 && i !== 2 && curves[i].next !== j) blob(pts.at(-1), w * 0.2)
      curves[i].next = j
      return pts[j - 1]
    }

    function resize(width, height) {
      const scale = width / 760,
        dpr = Math.min(devicePixelRatio, 2)
      word.width = Math.round(width * dpr)
      word.height = Math.round(height * dpr)
      ctx.scale(scale * dpr, scale * dpr)
      curves.forEach((c) => (c.next = 1))
    }
    return { draw, resize }
  }
  function createPen(pen) {
    let lastX = 0,
      tilt = 0,
      raise = 1,
      tip = [0, 0]
    function place([x, y], lift = 0) {
      tilt = mix(tilt, Math.max(-9, Math.min(9, (x - lastX) * 0.6)), 0.35)
      lastX = x
      raise = mix(raise, lift, 0.55)
      tip = [x, y]
      pen.style.transform =
        'translate(-50%,-100%) translate(' +
        x +
        'px,' +
        (y - 12 * lift) +
        'px) rotate(' +
        Math.min(32 + tilt, Math.asin(clamp((innerWidth - x - 16) / pen.clientHeight)) * 57.296) +
        'deg)'
      pen.style.filter =
        'drop-shadow(' +
        (2 + 5 * raise) +
        'px ' +
        (3 + 10 * raise) +
        'px ' +
        (2 + 6 * raise) +
        'px rgba(25,20,10,' +
        (0.35 - 0.14 * raise) +
        '))'
    }
    function fly(a, b, t) {
      t = t * t * (3 - 2 * t)
      const h = Math.sin(t * Math.PI)
      place([mix(a[0], b[0], t), mix(a[1], b[1], t) - 28 * h], h)
    }

    return {
      place,
      fly,
      get tip() {
        return tip
      },
    }
  }
  function split(el) {
    const str = el.textContent
    el.setAttribute('aria-label', str)
    el.innerHTML = str
      .split(' ')
      .map(
        (s) =>
          '<span aria-hidden="true" class="word-group">' +
          [...s].map((c) => '<span class="letter">' + c + '</span>').join('') +
          '</span>',
      )
      .join(' ')
  }

  function writing(el) {
    const lines = []
    for (const e of el.querySelectorAll('.letter')) {
      const r = rect(e)
      if (!lines.length || Math.abs(lines.at(-1).y - r.m) > r.h * 0.48)
        lines.push({ x: r.x, y: r.m, r: r.h * 0.13, chars: [] })
      const l = lines.at(-1)
      l.end = r.x + r.w
      l.chars.push([e, r.c, r.m])
    }
    return lines.map((l) => {
      const len = l.end - l.x
      return {
        len,
        run(t) {
          const d = t * len,
            x = l.x + d,
            a = d / (1.15 * l.r)
          for (const [e, c] of l.chars) {
            const p = t === 1 ? 1 : t === 0 ? 0 : clamp((x - c) / l.r + 0.5)
            if (e.p === p) continue
            e.p = p
            e.style.opacity = p
            e.style.filter = p === 1 ? '' : 'blur(' + (1 - p) * 1.5 + 'px)'
            e.style.translate = '0 ' + (3 - 3 * p) + 'px'
          }
          return [
            x - 0.45 * l.r * Math.sin(a),
            mix(l.chars[0][2], l.chars.at(-1)[2], t) + l.r * (Math.cos(a) - 0.3),
          ]
        },
      }
    })
  }

  site.handwriting = { createWriter, createPen, clamp, mix, dist, rect, split, writing, nib }
})()
