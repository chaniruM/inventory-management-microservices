import express from 'express';
import cors from 'cors';
import { createProxyMiddleware, fixRequestBody } from 'http-proxy-middleware';

const app = express();
const PORT = process.env.PORT || 3000;
const CORE_BACKEND_URL = process.env.CORE_BACKEND_URL || 'http://localhost:8080';

// Apply basic middleware
app.use(cors());
app.use(express.json());

// Log incoming requests
app.use((req, res, next) => {
    console.log(`[BFF] ${req.method} ${req.url}`);
    next();
});

// Setup proxy to the core backend
const apiProxy = createProxyMiddleware({
    target: CORE_BACKEND_URL,
    changeOrigin: true,
    pathFilter: '/api',
    on: {
        proxyReq: fixRequestBody,
    }
});

app.use('/', apiProxy);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'BFF Gateway is running' });
});

// Aggregate endpoint example (BFF pattern)
app.get('/api/dashboard-summary', async (req, res) => {
    try {
        // In a real scenario, this would use axios to fetch from multiple microservices
        // or multiple endpoints and combine them into a single payload for the frontend.
        res.json({
            message: "Dashboard summary endpoint ready for aggregation"
        });
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch dashboard summary" });
    }
});

app.listen(PORT, () => {
    console.log(`BFF Gateway running on http://localhost:${PORT}`);
    console.log(`Proxying /api to ${CORE_BACKEND_URL}`);
});
