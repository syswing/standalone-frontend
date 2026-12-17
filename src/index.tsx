import React, { lazy, Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import reportWebVitals from './reportWebVitals'
import store from './store'
import { Provider } from 'react-redux'
import { applyThemeColor } from './utils/themeColor'

applyThemeColor(localStorage.getItem('theme') === 'dark' ? '#0f172a' : '#ffffff')

const MuiProviders = lazy(() => import('./MuiProviders'))

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)
root.render(
  <Provider store={store}>
    <BrowserRouter>
      <Suspense fallback={<div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'100dvh' }}>加载中...</div>}>
        <MuiProviders>
          <App />
        </MuiProviders>
      </Suspense>
    </BrowserRouter>
  </Provider>,
)

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals

reportWebVitals()
