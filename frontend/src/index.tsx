import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { Provider } from 'react-redux'
import './index.css'
import './styles/game.css'
import App from './App'
import store from './redux/store'

const container = document.getElementById('root')
if (!container) {
    throw new Error('Root element #root not found')
}

const root = createRoot(container)

root.render(
    <Provider store={store}>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
            <App />
        </BrowserRouter>
    </Provider>
)
