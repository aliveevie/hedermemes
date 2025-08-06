import http from 'http';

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

// Advanced API test
async function testAdvancedAPI() {
  console.log('🧪 Testing Advanced Meme Coin API Endpoints...\n');

  try {
    // Test 1: Create a test token for transfer
    console.log('🚀 Test 1: Creating test token for transfer...');
    const createResponse = await makeRequest('/api/meme-coin/create-direct', 'POST', {
      tokenName: 'TransferTestCoin',
      tokenSymbol: 'TTC',
      initialSupply: 1000000,
      decimals: 0
    });
    console.log('Create Result:', createResponse);
    
    if (!createResponse.success) {
      console.log('❌ Failed to create token for transfer test');
      return;
    }

    const tokenId = createResponse.tokenId;
    const testAccountId = '0.0.123456'; // Example account for testing

    console.log('');

    // Test 2: Check balance before transfer
    console.log('💰 Test 2: Checking balance before transfer...');
    const balanceBefore = await makeRequest('/api/meme-coin/balance', 'POST', {
      accountId: '0.0.6495369', // Your account
      tokenId: tokenId
    });
    console.log('Balance Before:', balanceBefore);
    console.log('');

    // Test 3: Transfer tokens (this will fail with invalid account, but tests the endpoint)
    console.log('🔄 Test 3: Testing transfer endpoint...');
    const transferResponse = await makeRequest('/api/meme-coin/transfer', 'POST', {
      tokenId: tokenId,
      recipientAccountId: testAccountId,
      amount: 100
    });
    console.log('Transfer Result:', transferResponse);
    console.log('');

    // Test 4: Check balance after transfer
    console.log('💰 Test 4: Checking balance after transfer...');
    const balanceAfter = await makeRequest('/api/meme-coin/balance', 'POST', {
      accountId: '0.0.6495369', // Your account
      tokenId: tokenId
    });
    console.log('Balance After:', balanceAfter);
    console.log('');

    console.log('✅ All advanced API tests completed!');
    console.log('📊 Summary:');
    console.log(`   - Token Created: ${tokenId}`);
    console.log(`   - Transfer Test: ${transferResponse.success ? '✅' : '❌'} (expected to fail with invalid account)`);
    console.log(`   - Balance Check: ${balanceBefore.success && balanceAfter.success ? '✅' : '❌'}`);

  } catch (error) {
    console.error('❌ Advanced API test error:', error.message);
  }
}

// Run the advanced test
testAdvancedAPI(); 