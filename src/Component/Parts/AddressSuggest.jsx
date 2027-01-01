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

// Wraps an address box. `children` draws the box; `onPick` receives { address, city, state, pincode } and the spot on the map.
// `kind` says which box it is: 'area' fills the whole address; 'name' (flat, tower, landmark) takes just the
// name of the place; 'city' and 'pin' search only towns or PIN codes. `near` puts places around that spot first.
const ONLY = { city: ['(cities)'], pin: ['postal_code'] }
export default function AddressSuggest({ value, states, onPick, near, kind = 'area', children }) {
    const [typed, setTyped] = useState(false)
    const [list, setList] = useState([])
    const [active, setActive] = useState(-1)
    const [picked, setPicked] = useState(false)
    const [searching, setSearching] = useState(false)
    const session = useRef(null)
    const root = useRef(null)
    // On a phone the keyboard covers the lower half: move the box up once so that the list can be seen.
    useEffect(() => {
        if (list.length && window.matchMedia('(max-width:519px)').matches) root.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, [list.length > 0])
    const close = () => { setList([]); setActive(-1); setSearching(false) }

    useEffect(() => {
        const input = String(value || '').trim()
        if (!KEY || !typed || input.length < 4) { close(); return }
        let stale = false
        setSearching(true)
        const wait = setTimeout(async () => {
            try {
                const { AutocompleteSuggestion, AutocompleteSessionToken } = await places()
                // One token from first letter to the pick: Google bills that as one session.
                session.current = session.current || new AutocompleteSessionToken()
                const { suggestions } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({ input, sessionToken: session.current, includedRegionCodes: ['in'], ...(ONLY[kind] && { includedPrimaryTypes: ONLY[kind] }), ...(near && { locationBias: { center: near, radius: 5000 } }) })
                if (!stale) { setList(suggestions.map(item => item.placePrediction).filter(Boolean).slice(0, 5)); setActive(-1); setSearching(false) }
            } catch { if (!stale) close() }
        }, 300)
        return () => { stale = true; clearTimeout(wait) }
    }, [value, typed])

    const pick = async prediction => {
        setTyped(false)
        close()
        const name = (prediction.mainText || prediction.text).toString()
        if (kind === 'name') {
            session.current = null
            onPick(name)
            return
        }
        try {
            const place = prediction.toPlace()
            await place.fetchFields({ fields: ['addressComponents', 'formattedAddress', 'location'] })
            session.current = null
            const spot = place.location?.toJSON?.()
            const found = addressFromPlace(place, states)
            if (kind === 'city') onPick({ city: name, state: found.state })
            else if (kind === 'pin') onPick({ pincode: found.pincode || name, city: found.city, state: found.state })
            else onPick(found, spot)
            setPicked(kind === 'area')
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
        <div className="tn-suggest" ref={root} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) { setTyped(false); close() } }}>
            {children({ onKeyDown, onInput: () => { setTyped(true); setPicked(false) } })}
            {searching && <small className="tn-suggest__searching" role="status">Searching<span className="tn-suggest__wheel" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ transform: `rotate(${i * 30}deg)`, animationDelay: `${(i - 12) / 12}s` }} />)}</span></small>}
            {!searching && list.length > 0 && (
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
            {picked && <small className="tn-suggest__hint">Check the area, PIN code and city.</small>}
        </div>
    )
}
