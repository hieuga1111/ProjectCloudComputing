import Dashboard from './components/Dashboard'
import OrderForm from './components/OrderForm'

function App() {
    return (
        <div>
            <h1>Ticket Event System</h1>
            <p style={{ color: '#94a3b8', marginBottom: '3rem', fontSize: '1.2rem' }}>
                High-scale cloud computing demonstration
            </p>

            <div className="grid">
                <Dashboard />
                <OrderForm />
            </div>
        </div>
    )
}

export default App
