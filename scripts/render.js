;(() => {
  'use strict'
  const site = window.InkPortfolio

  const { profile, skills, steps, projects, achievements, certifications, profiles } = site.content
  const $ = (selector) => document.querySelector(selector)
  function element(tag, text, className) {
    const node = document.createElement(tag)
    if (text) node.textContent = text
    if (className) node.className = className
    return node
  }
  function link(text, href) {
    const a = element('a', text)
    a.href = href
    return a
  }
  function renderProject(project, index) {
    const wrapper = element('div', null, 'reveal')
    const card = element(project.link ? 'a' : 'button', null, 'card')
    const tilts = [-1.6, 1.2, -0.6]
    card.style.setProperty('--tilt', tilts[index % tilts.length] + 'deg')
    const img = element('img')
    img.alt = ''
    img.width = 960
    img.height = 600
    img.src = 'assets/work/' + project.image
    card.append(
      img,
      element('h3', project.name + (project.link ? ' ↗' : '')),
      element('p', project.line),
    )
    if (project.link) card.href = project.link
    else
      card.addEventListener('click', () => {
        $('#project-title').textContent = project.name
        $('dialog p').textContent = project.line
        $('dialog p+p').textContent = project.detail
        $('dialog').showModal()
      })
    wrapper.append(card)
    $('#grid').append(wrapper)
  }
  function noteGroup(title, items, render) {
    const group = element('div')
    group.append(element('small', title), ...items.map(render))
    $('.notes').append(group)
  }
  site.render = () => {
    $('#hi').textContent = "hi, i'm " + profile.name
    // The headline allows inline emphasis from the local content file.
    $('h1').innerHTML = profile.headline
    $('#sub').textContent = profile.role
    $('#sub').title = profile.subline
    $('#about h2').textContent = profile.aboutHeading
    $('#bio').textContent = profile.about
    $('#skills').append(...skills.map((s) => element('span', s)))
    steps.forEach(([name, line], index) => {
      const step = element('div', null, 'step')
      const copy = element('div')
      copy.append(element('h3', name), element('p', line, 'reveal'))
      step.append(element('div', String(index + 1), 'num'), copy, element('div', null, 'icon'))
      $('#steps').append(step)
    })
    projects.forEach(renderProject)
    noteGroup('ACHIEVEMENTS', achievements, ([rank, name]) => {
      const p = element('p')
      p.append(element('strong', rank), ' · ' + name)
      return p
    })
    noteGroup('CERTIFICATIONS', certifications, ([name, issuer]) => {
      const p = element('p', name)
      p.append(element('br'), issuer)
      return p
    })
    noteGroup('CODING PROFILES', profiles, ([name, url]) => link(name + ' ↗', url))
    const mail = 'mailto:' + profile.email
    $('#contact .btn').href = mail + '?subject=' + encodeURIComponent('Hi ' + profile.name + ' 👋')
    $('.social').append(
      link(profile.email, mail),
      link('GitHub ↗', 'https://github.com/' + profile.github),
      link('LinkedIn ↗', 'https://www.linkedin.com/in/' + profile.linkedin + '/'),
    )
    document.querySelectorAll('a[href^="https"]').forEach((a) => {
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    })
    $('footer span').textContent = '© ' + profile.full + ' · Written in ink, built with Codex'
  }
})()
