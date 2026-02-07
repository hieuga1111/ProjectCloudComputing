import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';

// Custom metrics
const successfulOrders = new Counter('successful_orders');
const failedOrders = new Counter('failed_orders');

export const options = {
    scenarios: {
        // 1. Normal usage (ramp up and hold)
        normal_load: {
            executor: 'ramping-arrival-rate',
            startRate: 10,
            timeUnit: '1s',
            preAllocatedVUs: 50,
            maxVUs: 100,
            stages: [
                { target: 50, duration: '1m' }, // Ramp to 50 iterations/s
                { target: 50, duration: '2m' }, // Hold for 2 min
                { target: 0, duration: '30s' }, // Ramp down
            ],
            gracefulStop: '0s',
        },
        // 2. Spike test (sudden burst) - To trigger HPA
        spike_test: {
            executor: 'ramping-arrival-rate',
            startRate: 0,
            timeUnit: '1s',
            preAllocatedVUs: 100,
            maxVUs: 1000,
            stages: [
                { target: 0, duration: '3m' }, // Wait for normal load to finish (approx)
                { target: 500, duration: '30s' }, // Spike to 500 iter/s
                { target: 500, duration: '1m' },  // Hold spike
                { target: 0, duration: '30s' },   // Ramp down
            ],
            startTime: '3m30s', // Start after normal load
        },
    },
    thresholds: {
        http_req_duration: ['p(95)<500'], // 95% of requests must complete below 500ms
        http_req_failed: ['rate<0.05'],   // http errors should be less than 5%
    },
};

const BASE_URL = __ENV.BASE_URL || 'http://backend:3000'; // Override with -e BASE_URL=...

export default function () {
    const payload = JSON.stringify({
        userId: `user-${__VU}`,
        quantity: Math.floor(Math.random() * 5) + 1,
    });

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    const res = http.post(`${BASE_URL}/order`, payload, params);

    const success = check(res, {
        'status is 200': (r) => r.status === 200,
        'status is 409 (sold out)': (r) => r.status === 409, // Acceptable logic error
    });

    if (res.status === 200) {
        successfulOrders.add(1);
    } else if (res.status !== 409) {
        failedOrders.add(1);
    }

    sleep(1);
}
