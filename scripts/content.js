// The only shared namespace. Classic scripts also work when opened from disk.
window.InkPortfolio = {}
;(() => {
  'use strict'
  const profile = {
    name: 'Bhavani Sankara Narayana',
    full: 'G. Bhavani Sankara Narayana',
    role: 'Third-year CSE (AI & ML) student at VNR VJIET',
    headline: 'I solve problems and build for the <i>web.</i>',
    subline: 'Exploring software engineering, web development and algorithms.',
    aboutHeading: 'From algorithms to apps.',
    about:
      'I’m G. Bhavani Sankara Narayana, a third-year Computer Science student specializing in AI and Machine Learning at VNR VJIET. I like working through data structure and algorithm problems, then putting that thinking to work in web apps. I’m especially interested in how software can help with everyday problems on campus and beyond.',
    email: 'bhavanisankara.x64@gmail.com',
    github: 'bhavani-sankara',
    linkedin: 'bhavanisankara13',
  }
  const skills = [
    'C/C++',
    'Python',
    'Java',
    'JavaScript',
    'React',
    'Node.js',
    'Express',
    'MongoDB',
    'MySQL',
    'Git & GitHub',
  ]
  const steps = [
    ['Understand', 'Who needs this, and what’s getting in their way?'],
    ['Plan', 'Sketch the screens and decide how the data should flow.'],
    ['Build', 'Start with one working feature and connect the pieces.'],
    ['Test', 'Try the edge cases and fix what breaks.'],
  ]
  const projects = [
    // Suggested stacks and descriptions for the campus and construction projects. Replace with confirmed details.
    {
      name: 'Campus Maintenance and Management System',
      line: 'A campus help desk for reporting repairs and tracking them through resolution.',
      image: 'campus.svg',
      detail: 'Suggested stack · React, Express, Node.js and MySQL',
    },
    {
      name: 'SignalSafe',
      line: 'A Flutter app that maps mobile dead zones and nearby help points along a drive.',
      image: 'signal.svg',
      link: 'https://github.com/bhavani-sankara/SignalSafe',
    },
    {
      name: 'Safe High-Rise: Construction Risk Assessment Platform',
      line: 'A workspace for identifying construction hazards and prioritizing risks on high-rise sites.',
      image: 'rise.svg',
      detail: 'Suggested stack · React, Python and MongoDB',
    },
  ]

  const achievements = [
    ['3rd place', 'Google Tech Sprint Hackathon'],
    ['5th rank', 'Top 100 Coders 3.0'],
  ]
  const certifications = [
    ['Smart Coder Diamond', 'Smart Interviews'],
    ['Full Stack Development', 'Masters Coding'],
  ]
  const profiles = [
    ['LeetCode', 'https://leetcode.com/u/x64bhs/'],
    ['CodeChef', 'https://www.codechef.com/users/bhs_exe'],
    ['HackerRank', 'https://www.hackerrank.com/profile/g_bhavanisankar1'],
  ]
  window.InkPortfolio.content = {
    profile,
    skills,
    steps,
    projects,
    achievements,
    certifications,
    profiles,
  }
})()
