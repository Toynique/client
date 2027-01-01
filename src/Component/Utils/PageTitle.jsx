import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { pageTitle } from '../../utils/pageTitle'

export default function PageTitle() {
  const { pathname } = useLocation()
  useEffect(() => { const title = pageTitle(pathname); if (title) document.title = title }, [pathname])
  return null
}
