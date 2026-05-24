import express from 'express';
import { handleChatStream } from '../services/aiManager.js';

const router = express.Router();

router.post('/', async (req, res) => {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'Valid messages array is required' });
    }

    // Set up headers for Server-Sent Events (SSE) streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders(); 

    try {
        await handleChatStream(messages, res);
    } catch (error) {
        console.error('Critical Error in chatRoute:', error);
        res.write(`data: ${JSON.stringify({ error: '\n\n[System Error: Unable to complete request.]' })}\n\n`);
        res.write('data: [DONE]\n\n');
        res.end();
    }
});

export default router;
