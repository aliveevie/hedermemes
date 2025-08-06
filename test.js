import { createMemeCoin, getAccountInfo } from './tools.js';

async function testMemeCoinCreation() {
  console.log('🧪 Testing Meme Coin Creation...\n');

  try {
    // Test 1: Get account info
    console.log('📊 Test 1: Getting account info...');
    const accountInfo = await getAccountInfo();
    console.log('Result:', accountInfo);
    console.log('');

    // Test 2: Create a meme coin
    console.log('🚀 Test 2: Creating meme coin...');
    const result = await createMemeCoin('TestCoin', 'TEST', 1000000, 0);
    console.log('Result:', result);
    console.log('');

    if (result.success) {
      console.log('✅ All tests passed!');
      console.log(`🎉 Created meme coin with ID: ${result.tokenId}`);
    } else {
      console.log('❌ Test failed:', result.message);
    }

  } catch (error) {
    console.error('❌ Test error:', error.message);
  }
}

// Run the test
testMemeCoinCreation(); 