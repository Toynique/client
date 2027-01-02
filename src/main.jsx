import React from 'react'
import ReactDOM from 'react-dom/client'
import {Provider} from 'react-redux'
import App from './App.jsx' 
import { store } from './redux/Store.js'
import axios from 'axios'
import { Url } from './url/url'
import { watchFaults } from './utils/faultReporter'
import { startVisitorPing } from './utils/visitorPing'

watchFaults(Url, axios)
startVisitorPing(Url)

ReactDOM.createRoot(document.getElementById('root')).render(

  // <React.StrictMode>
  //   <App />
  // </React.StrictMode>, 
  <Provider store={store}>
    <App />
  </Provider> 
)
