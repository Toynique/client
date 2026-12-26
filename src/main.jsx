import React from 'react'
import ReactDOM from 'react-dom/client'
import {Provider} from 'react-redux'
import axios from 'axios'
import App from './App.jsx'
import { store } from './redux/Store.js'
import { Url } from './url/url'

// Attach the signed-in customer token only to Toynique API requests.
// Never forward customer credentials to S3, payment gateways, or other hosts.
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('usertoken')
  if (!token) return config

  try {
    const requestUrl = new URL(config.url || '', config.baseURL || Url)
    const apiOrigin = new URL(Url).origin
    if (requestUrl.origin === apiOrigin) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch {
    // Leave malformed or non-URL requests unchanged.
  }

  return config
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <App />
  </Provider>
)
