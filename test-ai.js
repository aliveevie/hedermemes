import { processMemeCoinRequest } from './ai.js';

async function testAI() {
  console.log('🧪 Testing AI Meme Coin Creation...\n');
  
  try {
    const result = await processMemeCoinRequest('Create a meme coin called MoonCoin with symbol MOON and 1 million initial supply');
    
    console.log('AI Response:');
    console.log(JSON.stringify(result, null, 2));
    
    if (result.success) {
      if (result.tokenId) {
        console.log('\n✅ AI successfully created token with ID:', result.tokenId);
      } else {
        console.log('\n⚠️ AI response successful but no token ID found');
        console.log('Response format:', Object.keys(result));
      }
    } else {
      console.log('\n❌ AI failed:', result.message);
    }
  } catch (error) {
    console.error('❌ Test error:', error.message);
  }
}

testAI(); 