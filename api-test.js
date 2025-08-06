import http from 'http';

const BASE_URL = 'https://hederamemes-server.vercel.app';

// Test API endpoints
async function testAPI() {
  console.log('🧪 Testing Meme Coin API Endpoints...\n');

  try {
    // Test 1: Health check
    console.log('📊 Test 1: Health check...');
    const healthResponse = await makeRequest('/api/health', 'GET');
    console.log('Health:', healthResponse);
    console.log('');

    // Test 2: Account info
    console.log('📊 Test 2: Account info...');
    const accountResponse = await makeRequest('/api/meme-coin/account-info', 'GET');
    console.log('Account Info:', accountResponse);
    console.log('');

    // Test 3: Direct meme coin creation
    console.log('🚀 Test 3: Direct meme coin creation...');
    const createResponse = await makeRequest('/api/meme-coin/create-direct', 'POST', {
      tokenName: 'APITestCoin',
      tokenSymbol: 'API',
      initialSupply: 500000,
      decimals: 0
    });
    console.log('Create Result:', createResponse);
    console.log('');

    // Test 4: AI-powered meme coin creation
    console.log('🤖 Test 4: AI-powered meme coin creation...');
    const aiResponse = await makeRequest('/api/meme-coin/create', 'POST', {
      prompt: 'Create a meme coin called "MoonCoin" with symbol "MOON" and 1 million initial supply'
    });
    console.log('AI Result:', aiResponse);
    console.log('');

    console.log('✅ All API tests completed!');

  } catch (error) {
    console.error('❌ API test error:', error.message);
  }
}

// Helper function to make HTTP requests
function makeRequest(path, method, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          resolve(response);
        } catch (error) {
          resolve(body);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// Run the test
testAPI(); 