import dotenv from 'dotenv';
dotenv.config();

import { 
  Client, 
  PrivateKey, 
  TokenCreateTransaction,
  TokenType,
  TokenSupplyType,
  AccountId,
  TransferTransaction,
  TokenAssociateTransaction,
  AccountBalanceQuery
} from '@hashgraph/sdk';

// Initialize Hedera client
let client, treasuryId, treasuryKey, supplyKey;

function initializeHedera() {
  if (client) return { client, treasuryId, treasuryKey, supplyKey };

  // Debug: Check environment variables
  console.log('🔍 Environment Check:');
  console.log('   ACCOUNT_ID:', process.env.ACCOUNT_ID ? '✅ Set' : '❌ Missing');
  console.log('   PRIVATE_KEY:', process.env.PRIVATE_KEY ? '✅ Set' : '❌ Missing');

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
    throw new Error('Invalid private key format');
  }

  client = Client.forTestnet().setOperator(
    process.env.ACCOUNT_ID,
    privateKey,
  );

  treasuryId = AccountId.fromString(process.env.ACCOUNT_ID);
  treasuryKey = privateKey;
  supplyKey = PrivateKey.generateECDSA();

  return { client, treasuryId, treasuryKey, supplyKey };
}

// Create meme coin function
export async function createMemeCoin(tokenName, tokenSymbol, initialSupply, decimals = 0) {
  try {
    const { client, treasuryId, treasuryKey, supplyKey } = initializeHedera();

    // CREATE FUNGIBLE TOKEN (MEME COIN)
    let tokenCreateTx = await new TokenCreateTransaction()
      .setTokenName(tokenName)
      .setTokenSymbol(tokenSymbol)
      .setTokenType(TokenType.FungibleCommon)
      .setDecimals(decimals)
      .setInitialSupply(initialSupply)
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

    return {
      success: true,
      tokenId: tokenId.toString(),
      tokenName,
      tokenSymbol,
      initialSupply,
      decimals,
      message: `🎉 Successfully created meme coin: ${tokenName} (${tokenSymbol}) with ID: ${tokenId}`
    };
  } catch (error) {
    console.error('❌ Error creating meme coin:', error.message);
    return {
      success: false,
      error: error.message,
      message: `❌ Failed to create meme coin: ${error.message}`
    };
  }
}

// Transfer meme coins function
export async function transferMemeCoins(tokenId, recipientAccountId, amount) {
  try {
    const { client, treasuryId, treasuryKey } = initializeHedera();

    // First, associate the token with recipient account
    let associateTx = await new TokenAssociateTransaction()
      .setAccountId(AccountId.fromString(recipientAccountId))
      .setTokenIds([tokenId])
      .freezeWith(client);

    let associateSign = await associateTx.sign(treasuryKey);
    let associateSubmit = await associateSign.execute(client);
    await associateSubmit.getReceipt(client);

    // Transfer meme coins
    let transferTx = await new TransferTransaction()
      .addTokenTransfer(tokenId, treasuryId, -amount)
      .addTokenTransfer(tokenId, AccountId.fromString(recipientAccountId), amount)
      .freezeWith(client)
      .sign(treasuryKey);

    let transferSubmit = await transferTx.execute(client);
    let transferRx = await transferSubmit.getReceipt(client);

    return {
      success: true,
      message: `✅ Successfully transferred ${amount} meme coins to ${recipientAccountId}. Status: ${transferRx.status}`
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: `❌ Failed to transfer meme coins: ${error.message}`
    };
  }
}

// Check meme coin balance function
export async function checkMemeCoinBalance(accountId, tokenId) {
  try {
    const { client } = initializeHedera();

    let balanceQuery = await new AccountBalanceQuery()
      .setAccountId(AccountId.fromString(accountId))
      .execute(client);

    const tokenBalance = balanceQuery.tokens._map.get(tokenId);
    
    return {
      success: true,
      accountId,
      tokenId,
      balance: tokenBalance ? tokenBalance.toString() : "0",
      message: `💰 Account ${accountId} has ${tokenBalance ? tokenBalance.toString() : "0"} meme coins`
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: `❌ Failed to check balance: ${error.message}`
    };
  }
}

// Get account info function
export async function getAccountInfo() {
  try {
    const { treasuryId } = initializeHedera();
    
    return {
      success: true,
      accountId: treasuryId.toString(),
      message: `📊 Using account: ${treasuryId.toString()}`
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: `❌ Failed to get account info: ${error.message}`
    };
  }
} 