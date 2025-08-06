// index.js - Meme Coin Creator Agent
import dotenv from 'dotenv';
dotenv.config();

import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { AgentExecutor, createToolCallingAgent } from 'langchain/agents';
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
import readline from 'readline';

async function main() {
  // Initialize OpenAI LLM
  const llm = new ChatOpenAI({
    model: 'gpt-4o-mini',
  });

  // Hedera client setup (Testnet by default)
  const client = Client.forTestnet().setOperator(
    process.env.ACCOUNT_ID,
    PrivateKey.fromStringDer(process.env.PRIVATE_KEY),
  );

  // Treasury account setup (using operator account as treasury)
  const treasuryId = AccountId.fromString(process.env.ACCOUNT_ID);
  const treasuryKey = PrivateKey.fromStringDer(process.env.PRIVATE_KEY);
  
  // Generate supply key for the token
  const supplyKey = PrivateKey.generateECDSA();

  // Create custom tools for meme coin operations
  const createMemeCoinTool = {
    name: "create_meme_coin",
    description: "Create a new meme coin token on Hedera network",
    schema: {
      type: "object",
      properties: {
        tokenName: {
          type: "string",
          description: "The name of the meme coin (e.g., 'DogeCoin', 'PepeCoin')"
        },
        tokenSymbol: {
          type: "string", 
          description: "The symbol of the meme coin (e.g., 'DOGE', 'PEPE')"
        },
        initialSupply: {
          type: "number",
          description: "Initial supply of the meme coin (e.g., 1000000)"
        },
        decimals: {
          type: "number",
          description: "Number of decimal places (typically 0 for meme coins)"
        }
      },
      required: ["tokenName", "tokenSymbol", "initialSupply", "decimals"]
    },
    func: async ({ tokenName, tokenSymbol, initialSupply, decimals }) => {
      try {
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
          message: `🎉 Successfully created meme coin: ${tokenName} (${tokenSymbol}) with ID: ${tokenId.toString()}`
        };
      } catch (error) {
        return {
          success: false,
          error: error.message,
          message: `❌ Failed to create meme coin: ${error.message}`
        };
      }
    }
  };

  const transferMemeCoinTool = {
    name: "transfer_meme_coin",
    description: "Transfer meme coins to another account",
    schema: {
      type: "object",
      properties: {
        tokenId: {
          type: "string",
          description: "The token ID of the meme coin"
        },
        recipientAccountId: {
          type: "string",
          description: "The recipient account ID"
        },
        amount: {
          type: "number",
          description: "Amount of meme coins to transfer"
        }
      },
      required: ["tokenId", "recipientAccountId", "amount"]
    },
    func: async ({ tokenId, recipientAccountId, amount }) => {
      try {
        // First, associate the token with recipient account
        let associateTx = await new TokenAssociateTransaction()
          .setAccountId(AccountId.fromString(recipientAccountId))
          .setTokenIds([tokenId])
          .freezeWith(client);

        let associateSign = await associateTx.sign(PrivateKey.fromStringDer(process.env.PRIVATE_KEY));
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
  };

  const checkMemeCoinBalanceTool = {
    name: "check_meme_coin_balance",
    description: "Check the balance of meme coins for an account",
    schema: {
      type: "object",
      properties: {
        accountId: {
          type: "string",
          description: "The account ID to check balance for"
        },
        tokenId: {
          type: "string",
          description: "The token ID of the meme coin"
        }
      },
      required: ["accountId", "tokenId"]
    },
    func: async ({ accountId, tokenId }) => {
      try {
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
  };

  const tools = [createMemeCoinTool, transferMemeCoinTool, checkMemeCoinBalanceTool];

  // Load the structured chat prompt template for meme coin creation
  const prompt = ChatPromptTemplate.fromMessages([
    ['system', `You are a specialized Hedera meme coin creation assistant. You help users create, transfer, and manage meme coins on the Hedera network.

Your capabilities:
1. Create new meme coins with custom names, symbols, and supply
2. Transfer meme coins between accounts
3. Check meme coin balances

When creating meme coins:
- Use fun, creative names and symbols
- Set appropriate decimal places (usually 0 for meme coins)
- Set reasonable initial supply amounts
- ALWAYS return and display the actual token ID after creation
- Format the response clearly with the token ID prominently displayed

IMPORTANT: When a meme coin is created, you MUST return the actual token ID from the Hedera network. Do not use placeholder text like "[Token ID will be provided]".

Be enthusiastic and helpful! 🚀`],
    ['placeholder', '{chat_history}'],
    ['human', '{input}'],
    ['placeholder', '{agent_scratchpad}'],
  ]);

  // Create the underlying agent
  const agent = createToolCallingAgent({
    llm,
    tools,
    prompt,
  });
  
  // Wrap everything in an executor that will maintain memory
  const agentExecutor = new AgentExecutor({
    agent,
    tools,
  });
  
  // Set up readline interface for interactive input
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  console.log('🚀 Hedera Meme Coin Creator Agent');
  console.log('Create, transfer, and manage your meme coins on Hedera!');
  console.log('Type "exit" to quit\n');

  // Function to ask for user input
  const askQuestion = () => {
    rl.question('🎯 You: ', async (input) => {
      if (input.toLowerCase() === 'exit') {
        console.log('Thanks for creating meme coins! 👋');
        rl.close();
        return;
      }

      try {
        console.log('🤔 Creating your meme coin...');
        const response = await agentExecutor.invoke({ input });
        console.log('🤖 Assistant:', response.output);
        console.log(); // Empty line for readability
      } catch (error) {
        console.error('❌ Error:', error.message);
        console.log(); // Empty line for readability
      }

      // Ask for next question
      askQuestion();
    });
  };

  // Start the interactive loop
  askQuestion();
}

main().catch(console.error);