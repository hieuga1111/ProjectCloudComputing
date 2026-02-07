const express = require('express');
const promClient = require('prom-client');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Metrics Setup
const register = new promClient.Registry();
promClient.collectDefaultMetrics({ register });

const httpRequestsTotal = new promClient.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status']
});
register.registerMetric(httpRequestsTotal);

const orderProcessingDuration = new promClient.Histogram({
    name: 'order_processing_duration_seconds',
    help: 'Duration of order processing in seconds',
    buckets: [0.1, 0.5, 1, 2, 5]
});
register.registerMetric(orderProcessingDuration);

// Simulated Database
let ticketInventory = 10000;
const orders = [];

// Helper to simulate CPU intensive work (for HPA demo)
function blockCpu(ms) {
    const end = Date.now() + ms;
    while (Date.now() < end) { }
}

// Routes
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', inventory: ticketInventory });
});

app.get('/metrics', async (req, res) => {
    res.setHeader('Content-Type', register.contentType);
    res.send(await register.metrics());
});

app.post('/order', (req, res) => {
    const end = orderProcessingDuration.startTimer();
    try {
        const { userId, quantity } = req.body;
        const qty = parseInt(quantity) || 1;

        // Simulate some latency/processing
        // Uncomment the next line to drive CPU usage higher for HPA testing
        blockCpu(Math.random() * 50);

        if (ticketInventory >= qty) {
            ticketInventory -= qty;
            orders.push({ userId, quantity: qty, timestamp: new Date() });

            httpRequestsTotal.inc({ method: 'POST', route: '/order', status: '200' });
            res.status(200).json({ message: 'Order placed successfully', remainingTickets: ticketInventory });
        } else {
            httpRequestsTotal.inc({ method: 'POST', route: '/order', status: '409' });
            res.status(409).json({ message: 'Not enough tickets available' });
        }
    } catch (error) {
        console.error(error);
        httpRequestsTotal.inc({ method: 'POST', route: '/order', status: '500' });
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        end();
    }
});

app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});
