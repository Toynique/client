import React from 'react'

// Sets the ™ in a piece of stored text small and raised, like the ones written into the pages.
export default function withTm(text) {
    return String(text || '').split('™').flatMap((part, i) => i ? [<sup className="tn-tm" key={i}>™</sup>, part] : [part])
}
