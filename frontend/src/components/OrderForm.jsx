import { useState } from 'react'
import axios from 'axios'

export default function OrderForm() {
    const [userId, setUserId] = useState(`user-${Math.floor(Math.random() * 10000)}`)
    const [quantity, setQuantity] = useState(1)
    const [status, setStatus] = useState(null) // { type: 'success' | 'error', message: string }
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setStatus(null)

        try {
            const response = await axios.post('/order', {
                userId,
                quantity: parseInt(quantity)
            })
            setStatus({ type: 'success', message: response.data.message })
        } catch (err) {
            const msg = err.response?.data?.message || 'Order failed'
            setStatus({ type: 'error', message: msg })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="glass-card">
            <h2 style={{ marginTop: 0 }}>Book Tickets</h2>
            <form onSubmit={handleSubmit}>
                <div style={{ textAlign: 'left', marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>User ID</label>
                    <input
                        type="text"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        required
                    />
                </div>

                <div style={{ textAlign: 'left', marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Quantity</label>
                    <input
                        type="number"
                        min="1"
                        max="100"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        required
                    />
                </div>

                <button type="submit" disabled={loading} style={{ width: '100%' }}>
                    {loading ? 'Processing...' : 'Place Order'}
                </button>
            </form>

            {status && (
                <div style={{
                    marginTop: '1.5rem',
                    padding: '1rem',
                    borderRadius: '8px',
                    background: status.type === 'success' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: status.type === 'success' ? '#4ade80' : '#f87171'
                }}>
                    {status.message}
                </div>
            )}
        </div>
    )
}
