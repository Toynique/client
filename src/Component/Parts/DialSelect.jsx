import '../Cart/checkout.css'

// A small box showing just the code ("+91"). The list that opens still names every country.
export default function DialSelect({ list, value, onChange, label }) {
  const chosen = list.find(([code]) => code === value)
  return (
    <span className="tn-dial">
      <b aria-hidden="true">+{chosen ? chosen[2] : ''}</b>
      <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1l5 5 5-5" /></svg>
      <select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
        {list.map(([code, , number, name]) => <option key={code} value={code}>+{number} {name}</option>)}
      </select>
    </span>
  )
}
