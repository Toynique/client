// A small card that says what just happened and leaves by itself. It sits on the page's body,
// so it stays on screen after the form that raised it has closed.
const MARKS = { good: 'M7 14.5l4.5 4.5L21 9.5', bad: 'M9 9l10 10M19 9L9 19' }

export function notice(title, line, { kind = 'good', time = 2800 } = {}) {
    document.querySelector('.tn-note')?.remove()
    const card = document.createElement('div')
    card.className = `tn-note tn-note--${kind}`
    card.setAttribute('role', kind === 'bad' ? 'alert' : 'status')
    card.innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="13"/><path d="${MARKS[kind]}" pathLength="1"/></svg><span><b></b><small></small></span><i style="animation-duration:${time}ms"></i>`
    card.querySelector('b').textContent = title
    card.querySelector('small').textContent = line
    card.addEventListener('click', () => card.remove())
    document.body.appendChild(card)
    setTimeout(() => card.remove(), time)
}
