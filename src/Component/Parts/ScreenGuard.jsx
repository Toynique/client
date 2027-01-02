import React from 'react'
import { shouldReload } from '../../utils/staleScreen'
import { report } from '../../utils/faultReporter'

// Stands between a screen that fails to load and a blank page.
export default class ScreenGuard extends React.Component {
    state = { failed: false }

    static getDerivedStateFromError() { return { failed: true } }

    componentDidCatch(error) {
        report('crash', error?.message)
        let last = 0
        try { last = sessionStorage.getItem('tn-reloaded') } catch { return }
        if (!shouldReload(error, last, Date.now())) return
        try { sessionStorage.setItem('tn-reloaded', String(Date.now())) } catch { return }
        window.location.reload()
    }

    render() {
        if (!this.state.failed) return this.props.children
        return (
            <div role="alert" style={{ padding: '80px 20px', textAlign: 'center' }}>
                <p>This page did not load properly.</p>
                <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload the page</button>
            </div>
        )
    }
}
