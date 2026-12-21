;(() => {
  'use strict'
  const site = window.InkPortfolio

  site.render()
  const { strokes } = site.artwork
  const { createWriter, createPen, clamp, mix, rect, split, nib, writing } = site.handwriting
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)],
    reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  const colors = ['#1b2560', '#2343c4', '#ff5a36', '#1f6f54']
  let inkColor = colors[0]
  try {
    if (colors.includes(localStorage.ink)) inkColor = localStorage.ink
  } catch {}
  const firstInk = inkColor
  document.documentElement.style.setProperty('--ink', inkColor)

  if (matchMedia('(pointer:coarse)').matches)
    $('#hint').textContent = 'scroll down. the pen keeps writing ✎'
  if (innerWidth <= 760) $('#hint').textContent = 'scroll down. the pen keeps writing ✎'
  if (reducedMotion) $('#hint').textContent = 'dip the pen to change your drawing ink'

  const penController = createPen($('#pen'))
  const { place, fly } = penController
  const word = $('#word'),
    paper = $('#doodle'),
    pad = paper.getContext('2d')
  const { draw, resize } = createWriter(word, firstInk)
  all('#hi,h2,.step h3').forEach(split)
  let park, parkStart
  let intro = true,
    start,
    hi,
    coord,
    rest,
    timeline,
    virtual = 0,
    finish = false
  // Each pair gives the travel and writing times in seconds for one title stroke.
  const timing = [
    [0.45, 3.3],
    [0.26, 0.35],
    [0.2, 0.12],
    [0.28, 1],
  ]
  function opening(t) {
    const a = hi.run(clamp((t - 0.7) / 1.1))
    if (t < 0.7) return fly([innerWidth + 60, 0], a, t / 0.7)
    if (t < 1.8) return place(a)
    let from = a,
      time = 1.8
    for (let i = 0; i < strokes.length; i++) {
      const [gap, dur] = timing[i]
      if (t < time + gap) return fly(from, coord(strokes[i][0]), (t - time) / gap)
      time += gap
      from = coord(draw(i, clamp((t - time) / dur)))
      if (t < time + dur) return place(from)
      time += dur
    }
    intro = false
    parkStart = performance.now()
    all('.fade').forEach((e, i) => {
      e.style.transitionDelay = (finish ? 0 : i * 0.14) + 's'
      e.classList.add('on')
    })
    place(rest, 1)
  }

  // Keep the original ink of completed marks when rewinding or resizing.
  const memory = new Map()
  function layout() {
    const box = rect(word),
      scale = box.w / 760
    coord = ([x, y]) => [box.x + x * scale, box.y + y * scale]
    resize(box.w, box.h)
    hi = writing($('#hi'))[0]
    rest = coord([70, 244])
    park = coord([706, 230])
    if (!intro) {
      hi.run(1)
      strokes.forEach((c, i) => draw(i, 1))
    }
    sizePad()

    timeline = site.buildTimeline({ rest, box, memory })
  }
  let hover = null,
    drag = false,
    dipTime = null,
    dipFrom,
    changed = false
  function scrollPen() {
    const { end } = timeline
    const max = document.body.offsetHeight - innerHeight
    const target = reducedMotion
      ? end
      : scrollY < 2
        ? 0
        : Math.max(scrollY + innerHeight * 0.565, end - (max - 20 - scrollY) * 2.5)
    virtual += reducedMotion ? target - virtual : 0.22 * (target - virtual)
    if (Math.abs(target - virtual) < 0.1) virtual = target

    const { point, lift } = timeline.seek(virtual, inkColor)
    if (!hover && scrollY < 2 && virtual < 1 && !reducedMotion) {
      const t = clamp((performance.now() - parkStart - 230) / 590)
      if (t < 1) return fly(rest, park, t)
      return place(park, 1)
    }
    if (hover && scrollY < 2 && !reducedMotion) {
      const [x, y] = hover
      place(
        drag ? hover : [mix(penController.tip[0], x, 0.55), mix(penController.tip[1], y, 0.55)],
        drag ? 0 : 1,
      )
    } else if (scrollY > 0 && virtual < timeline.begin)
      fly(park, rest, clamp(virtual / timeline.begin))
    else place(point, lift)
  }
  function frame(now) {
    if (start === undefined) start = now
    if (intro) opening(reducedMotion || finish ? 20 : (now - start) / 1000)
    if (!intro) {
      if (dipTime !== null) dipFrame(now)
      else scrollPen()
    }
    requestAnimationFrame(frame)
  }
  let lines = []
  function sizePad() {
    const r = rect(paper)
    paper.width = r.w * 2
    paper.height = r.h * 2
    pad.scale(2, 2)
    for (const [a, b, c] of lines)
      nib(pad, [a[0] * r.w, a[1] * r.h], [b[0] * r.w, b[1] * r.h], 8, c)
  }
  function pointer(e) {
    if (e.pointerType === 'touch' || dipTime !== null || scrollY >= 2) return
    if (!drag && e.target !== $('#home')) {
      hover = null
      return
    }
    if (intro && !drag) return
    const p = [e.pageX, e.pageY]
    if (drag) {
      const a = hover || p,
        norm = ([x, y]) => [x / paper.clientWidth, y / paper.clientHeight]
      nib(pad, a, p, 8, inkColor)
      lines.push([norm(a), norm(p), inkColor])
      $('#clear').hidden = false
    }
    hover = p
  }
  $('#home').onpointerdown = (e) => {
    if (
      e.target !== $('#home') ||
      e.pointerType === 'touch' ||
      e.button ||
      dipTime !== null ||
      scrollY >= 2
    )
      return
    finish = true
    drag = true
    hover = null
    e.currentTarget.setPointerCapture(e.pointerId)
    pointer(e)
  }
  $('#home').onpointermove = pointer
  $('#home').onpointerleave = () => {
    if (!drag) hover = null
  }
  window.onpointerup = window.onpointercancel = () => (drag = false)
  $('#clear').onclick = () => {
    lines = []
    sizePad()
    $('#clear').hidden = true
  }
  function changeInk() {
    inkColor = colors[(colors.indexOf(inkColor) + 1) % colors.length]
    $('#surface').setAttribute('fill', inkColor)
    try {
      localStorage.ink = inkColor
    } catch {}
    $('#dip').setAttribute(
      'aria-label',
      'Current ink ' +
        ['blue-black', 'cobalt', 'tomato', 'emerald'][colors.indexOf(inkColor)] +
        '. Dip to change.',
    )
  }
  $('#dip').onclick = () => {
    if (dipTime !== null) return
    if (reducedMotion) return changeInk()
    finish = true
    hover = null
    dipTime = performance.now()
    dipFrom = penController.tip
    changed = false
  }
  function dipFrame(now) {
    const t = (now - dipTime) / 1000,
      r = rect($('#surface')),
      a = [r.c, r.m + 2],
      b = [r.c, r.m - 36]
    if (t < 0.48) return fly(dipFrom, a, t / 0.48)
    if (!changed) {
      changed = true
      changeInk()
      $('#surface').animate(
        [
          {
            stroke: '#fff',
            strokeWidth: 3,
            transformOrigin: 'center',
            transformBox: 'fill-box',
            transform: 'scale(.2)',
          },
          {
            stroke: '#fff0',
            strokeWidth: 0,
            transformOrigin: 'center',
            transformBox: 'fill-box',
            transform: 'scale(1)',
          },
        ],
        450,
      )
      $('#drop').style.background = inkColor
      $('#drop').animate(
        [
          { transform: 'translate(' + (b[0] - 4) + 'px,' + b[1] + 'px)', opacity: 1 },
          { transform: 'translate(' + (b[0] - 4) + 'px,' + a[1] + 'px)', opacity: 0 },
        ],
        { delay: 340, duration: 300 },
      )
    }
    if (t < 1.12) place([a[0], mix(a[1], b[1], clamp((t - 0.65) / 0.17))])
    else if (t < 1.64) fly(b, park, (t - 1.12) / 0.52)
    else dipTime = null
  }
  function onScroll() {
    if (scrollY >= 2) {
      finish = true
      hover = null
      dipTime = null
    }
    $('nav').classList.toggle('down', scrollY > 10)
  }
  window.addEventListener('scroll', onScroll)
  let timer
  window.onresize = () => {
    clearTimeout(timer)
    timer = setTimeout(layout, 150)
  }
  document.fonts.ready.then(() => {
    layout()
    onScroll()
    requestAnimationFrame(frame)
  })
})()
