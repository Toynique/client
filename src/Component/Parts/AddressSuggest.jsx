import React, { useEffect, useRef, useState } from 'react'
import { addressFromPlace } from '../../utils/placeAddress'
import './addresssuggest.css'

// Google's browser key. It is public by design, so it must be limited to our website in Google Cloud.
// Without it the field is an ordinary one.
const KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY

let library
const places = () => {
    library = library || new Promise((resolve, reject) => {
        const script = document.createElement('script')
        window.tnMapsReady = () => resolve(window.google.maps.importLibrary('places'))
        script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&loading=async&callback=tnMapsReady`
        script.onerror = () => { library = null; script.remove(); reject(new Error('Maps did not load')) }
        document.head.appendChild(script)
    })
    return library
}

// Wraps an address box. `children` draws the box; `onPick` receives { address, city, state, pincode }.
export default function AddressSuggest({ value, states, onPick, children }) {
    const [typed, setTyped] = useState(false)
    const [list, setList] = useState([])
    const [active, setActive] = useState(-1)
    const [picked, setPicked] = useState(false)
    const session = useRef(null)
    const close = () => { setList([]); setActive(-1) }

    useEffect(() => {
        const input = String(value || '').trim()
        if (!KEY || !typed || input.length < 4) { close(); return }
        let stale = false
        const wait = setTimeout(async () => {
            try {
                const { AutocompleteSuggestion, AutocompleteSessionToken } = await places()
                // One token from first letter to the pick: Google bills that as one session.
                session.current = session.current || new AutocompleteSessionToken()
                const { suggestions } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({ input, sessionToken: session.current, includedRegionCodes: ['in'] })
                if (!stale) { setList(suggestions.map(item => item.placePrediction).filter(Boolean).slice(0, 5)); setActive(-1) }
            } catch { if (!stale) close() }
        }, 300)
        return () => { stale = true; clearTimeout(wait) }
    }, [value, typed])

    const pick = async prediction => {
        setTyped(false)
        close()
        try {
            const place = prediction.toPlace()
            await place.fetchFields({ fields: ['addressComponents', 'formattedAddress'] })
            session.current = null
            onPick(addressFromPlace(place, states))
            setPicked(true)
        } catch { /* keep what the customer typed */ }
    }

    const onKeyDown = event => {
        if (!list.length) return
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setActive(at => (at + (event.key === 'ArrowDown' ? 1 : list.length)) % list.length)
        } else if (event.key === 'Enter' && active >= 0) { event.preventDefault(); pick(list[active]) }
        else if (event.key === 'Escape') { event.stopPropagation(); close() }
    }

    return (
        <div className="tn-suggest" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close() }}>
            {children({ onKeyDown, onInput: () => { setTyped(true); setPicked(false) } })}
            {list.length > 0 && (
                <div className="tn-suggest__list">
                    <ul aria-label="Address suggestions">
                        {list.map((item, i) => (
                            <li key={item.placeId}>
                                <button type="button" className={i === active ? 'is-active' : undefined} onMouseDown={event => event.preventDefault()} onClick={() => pick(item)}>{item.text.toString()}</button>
                            </li>
                        ))}
                    </ul>
                    <span translate="no">Google Maps</span>
                </div>
            )}
            {picked && <small className="tn-suggest__hint">Check the address and add your flat or house number.</small>}
        </div>
    )
}
