import dotenv from 'dotenv';
dotenv.config();

import { 
  Client, 
  PrivateKey, 
  TokenCreateTransaction,
  TokenType,
  TokenSupplyType,
  AccountId
} from '@hashgraph/sdk';

async function createMemeCoin() {
  // Debug: Check environment variables
  console.log('🔍 Environment Check:');
  console.log('   ACCOUNT_ID:', process.env.ACCOUNT_ID ? '✅ Set' : '❌ Missing');
  console.log('   PRIVATE_KEY:', process.env.PRIVATE_KEY ? '✅ Set' : '❌ Missing');
  console.log('   Account ID:', process.env.ACCOUNT_ID);
  console.log('   Private Key (first 20 chars):', process.env.PRIVATE_KEY ? process.env.PRIVATE_KEY.substring(0, 20) + '...' : 'Not set');
  console.log('');
  // Hedera client setup (Testnet by default)
  let privateKey;
  try {
    // Try different key formats
    if (process.env.PRIVATE_KEY.startsWith('302e020100300506032b657004220420')) {
      // DER format
      privateKey = PrivateKey.fromStringDer(process.env.PRIVATE_KEY);
    } else {
      // Raw string format
      privateKey = PrivateKey.fromString(process.env.PRIVATE_KEY);
    }
  } catch (error) {
    console.error('❌ Error parsing private key:', error.message);
    console.log('🔑 Make sure your PRIVATE_KEY in .env is correct');
    process.exit(1);
  }

  const client = Client.forTestnet().setOperator(
    process.env.ACCOUNT_ID,
    privateKey,
  );

  // Treasury account setup (using operator account as treasury)
  const treasuryId = AccountId.fromString(process.env.ACCOUNT_ID);
  const treasuryKey = privateKey;
  
  // Generate supply key for the token
  const supplyKey = PrivateKey.generateECDSA();

  try {
    // CREATE FUNGIBLE TOKEN (MEME COIN)
    let tokenCreateTx = await new TokenCreateTransaction()
      .setTokenName("MoonCoin")
      .setTokenSymbol("MOON")
      .setTokenType(TokenType.FungibleCommon)
      .setDecimals(0)
      .setInitialSupply(1000000)
      .setTreasuryAccountId(treasuryId)
      .setSupplyType(TokenSupplyType.Infinite)
      .setSupplyKey(supplyKey)
      .freezeWith(client);

    // SIGN WITH TREASURY KEY
    let tokenCreateSign = await tokenCreateTx.sign(treasuryKey);

    // SUBMIT THE TRANSACTION
    let tokenCreateSubmit = await tokenCreateSign.execute(client);

    // GET THE TRANSACTION RECEIPT
    let tokenCreateRx = await tokenCreateSubmit.getReceipt(client);

    // GET THE TOKEN ID
    let tokenId = tokenCreateRx.tokenId;

    // LOG THE TOKEN ID TO THE CONSOLE
    console.log(`🎉 Successfully created meme coin: MoonCoin (MOON) with ID: ${tokenId}`);
    console.log(`📊 Token Details:`);
    console.log(`   - Name: MoonCoin`);
    console.log(`   - Symbol: MOON`);
    console.log(`   - Initial Supply: 1,000,000`);
    console.log(`   - Decimals: 0`);
    console.log(`   - Token ID: ${tokenId}`);
    
    return tokenId;
  } catch (error) {
    console.error('❌ Error creating meme coin:', error.message);
    throw error;
  }
}

// Run the function
createMemeCoin().catch(console.error);