import http from 'http';
import url from 'url';
import { 
  processMemeCoinRequest, 
  createMemeCoinDirect, 
  transferMemeCoinsDirect, 
  checkBalanceDirect, 
  getAccountInfoDirect 
} from './ai.js';

const PORT = 3001;

const server = http.createServer(async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;

  // Health endpoint
  if (path === '/api/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'OK', message: 'Server is running' }));
    return;
  }

  // Hedera status endpoint
  if (path === '/api/hedera/status' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ network: 'testnet', status: 'connected' }));
    return;
  }

  // AI-powered meme coin creation endpoint
  if (path === '/api/meme-coin/create' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', async () => {
      try {
        const { prompt } = JSON.parse(body);
        const result = await processMemeCoinRequest(prompt);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON', message: error.message }));
      }
    });
    return;
  }

  // Direct meme coin creation endpoint
  if (path === '/api/meme-coin/create-direct' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', async () => {
      try {
        const { tokenName, tokenSymbol, initialSupply, decimals } = JSON.parse(body);
        const result = await createMemeCoinDirect(tokenName, tokenSymbol, initialSupply, decimals);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON', message: error.message }));
      }
    });
    return;
  }

  // Transfer meme coins endpoint
  if (path === '/api/meme-coin/transfer' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', async () => {
      try {
        const { tokenId, recipientAccountId, amount } = JSON.parse(body);
        const result = await transferMemeCoinsDirect(tokenId, recipientAccountId, amount);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON', message: error.message }));
      }
    });
    return;
  }

  // Check balance endpoint
  if (path === '/api/meme-coin/balance' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', async () => {
      try {
        const { accountId, tokenId } = JSON.parse(body);
        const result = await checkBalanceDirect(accountId, tokenId);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON', message: error.message }));
      }
    });
    return;
  }

  // Get account info endpoint
  if (path === '/api/meme-coin/account-info' && req.method === 'GET') {
    try {
      const result = await getAccountInfoDirect();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(result));
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Server error', message: error.message }));
    }
    return;
  }

  // Default response
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Hedera Server API' }));
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/api/health`);
  console.log(`🌐 Hedera status: http://localhost:${PORT}/api/hedera/status`);
});
