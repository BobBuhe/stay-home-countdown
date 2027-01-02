(() => {
  const tabs = document.querySelector('.tabs')
  const buttons = [...tabs.querySelectorAll('button')]
  function select(index, focus) {
    for (const [i, button] of buttons.entries()) {
      const current = i === index
      button.setAttribute('aria-selected', String(current))
      button.tabIndex = current ? 0 : -1
      document.getElementById(button.getAttribute('aria-controls')).hidden = !current
    }
    if (focus) buttons[index].focus({preventScroll:true})
  }
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => select(i, false))
    button.addEventListener('keydown', event => {
      const to = {ArrowLeft: (i+buttons.length-1)%buttons.length, ArrowRight:(i+1)%buttons.length, Home:0, End:buttons.length-1}[event.key]
      if (to == null) return
      event.preventDefault()
      select(to, true)
    })
  })
  select(0, false)
  tabs.hidden = false
})()