import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { AgentExecutor, createToolCallingAgent } from 'langchain/agents';
import { createMemeCoin, transferMemeCoins, checkMemeCoinBalance, getAccountInfo } from './tools.js';

// Initialize OpenAI LLM
const llm = new ChatOpenAI({
  model: 'gpt-4o-mini',
});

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
    return await createMemeCoin(tokenName, tokenSymbol, initialSupply, decimals);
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
    return await transferMemeCoins(tokenId, recipientAccountId, amount);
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
    return await checkMemeCoinBalance(accountId, tokenId);
  }
};

const getAccountInfoTool = {
  name: "get_account_info",
  description: "Get information about the current Hedera account",
  schema: {
    type: "object",
    properties: {},
    required: []
  },
  func: async () => {
    return await getAccountInfo();
  }
};

const tools = [createMemeCoinTool, transferMemeCoinTool, checkMemeCoinBalanceTool, getAccountInfoTool];

// Load the structured chat prompt template for meme coin creation
const prompt = ChatPromptTemplate.fromMessages([
  ['system', `You are a specialized Hedera meme coin creation assistant. You help users create, transfer, and manage meme coins on the Hedera network.

Your capabilities:
1. Create new meme coins with custom names, symbols, and supply
2. Transfer meme coins between accounts
3. Check meme coin balances
4. Get account information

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

// Main function to process user input
export async function processMemeCoinRequest(userInput) {
  try {
    console.log('🤔 Processing meme coin request...');
    const response = await agentExecutor.invoke({ input: userInput });
    return {
      success: true,
      output: response.output,
      message: response.output
    };
  } catch (error) {
    console.error('❌ Error processing request:', error.message);
    return {
      success: false,
      error: error.message,
      message: `❌ Error: ${error.message}`
    };
  }
}

// Direct function calls for API usage
export async function createMemeCoinDirect(tokenName, tokenSymbol, initialSupply, decimals = 0) {
  return await createMemeCoin(tokenName, tokenSymbol, initialSupply, decimals);
}

export async function transferMemeCoinsDirect(tokenId, recipientAccountId, amount) {
  return await transferMemeCoins(tokenId, recipientAccountId, amount);
}

export async function checkBalanceDirect(accountId, tokenId) {
  return await checkMemeCoinBalance(accountId, tokenId);
}

export async function getAccountInfoDirect() {
  return await getAccountInfo();
} 