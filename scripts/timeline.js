;(() => {
  'use strict'
  const site = window.InkPortfolio

  const { rect, dist, mix, writing, clamp } = site.handwriting
  const { icons } = site.artwork
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)]
  // Rebuild the route from actual element sizes after fonts load and on resize.
  // The playhead is measured in page pixels and can move in either direction.
  site.buildTimeline = function ({ rest, box, memory }) {
    const layer = $('#ink')
    layer.replaceChildren()
    layer.style.height = '0'
    $('#props').style.height = layer.style.height = document.body.offsetHeight + 'px'
    const pieces = []
    let pos = rest,
      end = 0
    const mobile = innerWidth <= 760,
      margin = Math.max(13, innerWidth * 0.047)
    function add(kind, to, len, run, el, show) {
      const dy = Math.max(0, to[1] - pos[1]),
        budget =
          kind === 'move'
            ? Math.min(12, len * 0.06)
            : kind === 'write'
              ? len * 0.17
              : dy > len * 0.6
                ? dy * 0.72 + 10
                : len * 0.08 + dy * 0.6
      // Keep accumulated drawing time within the visible writing area.
      const begin = Math.max(end, pos[1] - 60)
      end = Math.max(begin + 1, to[1] - 85, Math.min(to[1] + 105, begin + Math.max(1, budget)))
      pieces.push({ kind, begin, end, run, el, to, show })
      pos = to
    }
    function move(to) {
      const a = pos
      add('move', to, dist(a, to), (t) => [
        mix(a[0], to[0], t),
        mix(a[1], to[1], t) - 24 * Math.sin(t * Math.PI),
      ])
    }
    function path(d, show, offset = [0, 0], s = 1) {
      const e = document.createElementNS(layer.namespaceURI, 'path')
      e.dataset.key = layer.childElementCount
      e.setAttribute('d', d)
      e.setAttribute('fill', 'none')
      e.setAttribute('stroke-width', 2.6 / s)
      e.setAttribute('stroke-linecap', 'round')
      e.setAttribute('stroke-linejoin', 'round')
      e.setAttribute('transform', 'translate(' + offset + ') scale(' + s + ')')
      layer.append(e)
      const l = e.getTotalLength()
      e.style.strokeDasharray = l
      const point = (t) => {
        const p = e.getPointAtLength(t * l)
        return [offset[0] + s * p.x, offset[1] + s * p.y]
      }
      if (dist(pos, point(0)) > 2) move(point(0))
      add(
        'ink',
        point(1),
        l * s,
        (t) => {
          e.style.strokeDashoffset = (1 - t) * l
          return point(t)
        },
        e,
        show,
      )
    }
    function thread([x, y], via) {
      const [a, b] = pos,
        u = via ?? a,
        v = Math.min(y - 36, b + 62),
        m = (v + y) / 2,
        k = mobile ? 10 : 24
      let d = 'M' + pos + ' C' + a + ',' + (b + 32) + ' ' + u + ',' + (v - 36) + ' ' + u + ',' + v
      if (y - v > 140)
        d +=
          ' C' +
          (u - k) +
          ',' +
          (m - 40) +
          ' ' +
          (u + k * 2) +
          ',' +
          (m + 30) +
          ' ' +
          (u + k) +
          ',' +
          m +
          ' S' +
          (u - k) +
          ',' +
          m +
          ' ' +
          u +
          ',' +
          (m + 28)
      d += ' C' + u + ',' + (y - 30) + ' ' + (x - 28) + ',' + (y - 16) + ' ' + x + ',' + y
      path(d)
    }
    function write(el, connect, show) {
      writing(el).forEach(({ len, run }, i) => {
        const a = run(0)
        if (!i && connect !== false) thread([a[0] - 9, a[1]], connect)
        move(a)
        add('write', run(1), len, run, el, show)
        run(0)
      })
    }
    const about = rect($('#about')),
      process = rect($('#process'))
    write($('#about h2'), Math.max(margin, box.x - 18), $('#about .reveal'))
    move([about.x - 10, pos[1] + 26])
    write($('#process h2'), margin)
    for (const [i, step] of all('.step').entries()) {
      const r = rect(step.querySelector('.num')),
        radius = r.w * 0.59
      if (i === 0) move([process.x + 30, rect($('#process h2')).y + rect($('#process h2')).h + 12])
      else {
        const prev = rect(all('.step')[i - 1])
        move([pos[0], prev.y + prev.h + 5])
      }
      thread([r.c - radius, r.m], i % 2 && !mobile ? process.x + process.w * 0.37 : margin)
      let d = ''
      for (let j = 0; j <= 112; j++) {
        const t = (j * Math.PI) / 50,
          k = radius * (1 + 0.027 * Math.sin(3 * t) + 0.012 * Math.cos(7 * t))
        d += (j ? 'L' : 'M') + [r.c - k * Math.cos(t), r.m - k * Math.sin(t)]
      }
      path(d)
      write(step.querySelector('h3'), false, step.querySelector('p'))
      const q = rect(step.querySelector('.icon'))
      for (const stroke of icons[i] || []) path(stroke, null, [q.x, q.y], q.w / 70)
    }
    move([pos[0], rect($('#steps')).y + rect($('#steps')).h + 12])
    write($('#work h2'), margin)
    const w = rect($('#work h2'))
    path(
      'M' +
        [w.x, w.y + w.h + 7] +
        ' q' +
        [Math.min(170, w.w * 0.44), -15, Math.min(365, w.w * 0.9), -4],
    )
    for (const card of all('#grid>div')) {
      const r = rect(card)
      path('M' + [r.x + r.w - 31, r.y - 16] + ' l9 10 q11 -24 26 -32', card)
    }
    const notes = rect($('.notes'))
    move([innerWidth - margin, notes.y - 60])
    move([margin, notes.y - 60])
    write($('#contact h2'), margin)
    const btn = rect($('#contact .btn')),
      x = btn.c,
      y = btn.m,
      rx = btn.w * 0.5 + 20,
      ry = btn.h * 0.5 + 12
    path('M' + pos + ' q35 42 ' + [x + rx - pos[0], y - pos[1]] + ' m0 0 l4 -14 m-4 14 l14 -4')
    path(
      'M' +
        [x + rx, y] +
        ' a' +
        [rx, ry, 0, 1, 1, -2 * rx, 0] +
        ' a' +
        [rx, ry + 3, 0, 1, 1, 2 * rx, 3] +
        ' q0 10 -15 17',
    )
    const hx = mobile ? x - 28 : x + rx + 34,
      hy = mobile ? y + 79 : y
    path('M' + [hx, hy] + ' c-22 -19 -31 4 0 22 c29 -20 19 -41 0 -22', $('#seal'))
    move([Math.min(innerWidth - 25, hx + (mobile ? 95 : 115)), hy + 27])
    $('#seal').style.left = hx + 24 + 'px'
    $('#seal').style.top = hy - 27 + 'px'

    function seek(virtual, ink) {
      let point = rest,
        lift = 1
      pieces.forEach(({ begin, end, el, kind, run, show, to }, i) => {
        const p = clamp((virtual - begin) / (end - begin)),
          item = pieces[i]
        if (p > 0 && el && !item.p) {
          const key = kind === 'write' ? el : el.dataset.key
          if (!memory.has(key)) memory.set(key, ink)
          el.style[kind === 'ink' ? 'stroke' : 'color'] = memory.get(key)
        }
        if (item.p !== p) {
          item.point = run(p)
          item.p = p
          if (show)
            show.classList.toggle(
              'on',
              p > (show.id === 'seal' ? 0.97 : kind === 'write' ? 0.35 : 0.07),
            )
        }
        if (p > 0) {
          point = p === 1 ? to : item.point
          lift = kind === 'move' || p === 1 ? 1 : 0
        }
      })

      return { point, lift }
    }
    return { end, begin: pieces[0].begin, seek }
  }
})()
