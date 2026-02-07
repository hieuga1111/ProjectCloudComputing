import { useState, useEffect } from 'react'
import axios from 'axios'

export default function Dashboard() {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const fetchData = async () => {
        try {
            const response = await axios.get('/health')
            setData(response.data)
            setError(null)
        } catch (err) {
            console.error('Error fetching dashboard data:', err)
            setError('System Unavailable')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
        // Poll every 2 seconds
        const interval = setInterval(fetchData, 2000)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className="glass-card">
            <h2 style={{ marginTop: 0 }}>System Status</h2>
            {loading && !data ? (
                <p>Loading...</p>
            ) : error ? (
                <div className="status-badge status-error">{error}</div>
            ) : (
                <div>
                    <div className="status-badge status-ok" style={{ marginBottom: '1rem' }}>
                        {data.status.toUpperCase()}
                    </div>

                    <div style={{ marginTop: '1rem' }}>
                        <div className="stat-label">Available Tickets</div>
                        <div className="stat-value">{data.inventory.toLocaleString()}</div>
                    </div>
                </div>
            )}
        </div>
    )
}
