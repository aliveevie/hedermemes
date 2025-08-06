# 🚀 HederMemes - AI-Powered Meme Coin Creation Platform

> **Create, deploy, and manage meme coins on Hedera with AI assistance**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-HederMemes-blue?style=for-the-badge&logo=vercel)](https://hedermemes.vercel.app/)
[![Demo Video](https://img.shields.io/badge/Demo%20Video-Watch%20Now-red?style=for-the-badge&logo=loom)](https://www.loom.com/share/739a048ce91b43c3aefc9380ec8c5d19?sid=7b85c177-126d-4db5-a958-bd49d174b2b7)
[![Hedera](https://img.shields.io/badge/Built%20on-Hedera-green?style=for-the-badge&logo=hedera)](https://hedera.com/)
[![License](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)](LICENSE)

## 📖 Overview

HederMemes is a revolutionary platform that combines the power of AI with Hedera's blockchain technology to enable users to create, deploy, and manage meme coins effortlessly. Built with modern web technologies and integrated with multiple wallet providers, HederMemes offers a seamless experience for both beginners and experienced developers.

### ✨ Key Features

- 🤖 **AI-Powered Creation**: Generate meme coins using natural language prompts
- 🔗 **Multi-Wallet Support**: Connect with HashPack, Blade, MetaMask, and WalletConnect
- ⚡ **Instant Deployment**: Deploy tokens directly on Hedera testnet/mainnet
- 💰 **Token Management**: Transfer, check balances, and manage your meme coins
- 🎨 **Modern UI**: Beautiful, responsive interface built with Material-UI
- 🔒 **Secure**: Built on Hedera's enterprise-grade blockchain
- 🚀 **Serverless**: Deployed on Vercel for optimal performance

## 🏗️ Architecture

This project consists of two main components:

1. **Backend Server** (`server.js`) - Node.js API server with AI integration
2. **Frontend UI** (`hedermemes/`) - React TypeScript application with Material-UI

```
hello-hedera-agent-kit/
├── server.js              # Backend API server
├── ai.js                  # AI integration for meme coin creation
├── vercel.json           # Vercel deployment configuration
├── package.json          # Backend dependencies
└── hedermemes/           # Frontend React application
    ├── src/
    │   ├── components/   # React components
    │   ├── pages/        # Application pages
    │   ├── services/     # API services
    │   └── contexts/     # React contexts
    └── package.json      # Frontend dependencies
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Hedera Testnet Account** - [Create one here](https://portal.hedera.com/register)
- **Wallet Extension** - HashPack, Blade, MetaMask, or WalletConnect

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd hello-hedera-agent-kit
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd hedermemes
   npm install
   ```

4. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   # Hedera Configuration
   HEDERA_OPERATOR_ID=your_operator_id
   HEDERA_OPERATOR_KEY=your_operator_private_key
   HEDERA_NETWORK=testnet
   
   # AI Configuration (if using AI features)
   OPENAI_API_KEY=your_openai_api_key
   ```

5. **Start the development servers**

   **Backend (Terminal 1):**
   ```bash
   npm start
   ```
   Server will run on `http://localhost:3001`

   **Frontend (Terminal 2):**
   ```bash
   cd hedermemes
   npm start
   ```
   UI will run on `http://localhost:3000`

## 🛠️ API Endpoints

The backend server provides the following REST API endpoints:

### Health & Status
- `GET /api/health` - Server health check
- `GET /api/hedera/status` - Hedera network status

### Meme Coin Operations
- `POST /api/meme-coin/create` - AI-powered meme coin creation
- `POST /api/meme-coin/create-direct` - Direct meme coin creation
- `POST /api/meme-coin/transfer` - Transfer meme coins
- `POST /api/meme-coin/balance` - Check token balance
- `GET /api/meme-coin/account-info` - Get account information

### Example API Usage

```javascript
// Create a meme coin with AI
const response = await fetch('/api/meme-coin/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: "Create a meme coin called 'DogeMoon' with symbol 'DOGE'"
  })
});

// Create a meme coin directly
const response = await fetch('/api/meme-coin/create-direct', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    tokenName: "DogeMoon",
    tokenSymbol: "DOGE",
    initialSupply: 1000000,
    decimals: 8
  })
});
```

## 🎨 Frontend Features

### Wallet Integration
- **HashPack Wallet**: Native Hedera wallet support
- **Blade Wallet**: Alternative Hedera wallet
- **MetaMask**: Ethereum wallet with Hedera ECDSA support
- **WalletConnect**: Multi-wallet connection protocol

### User Interface
- **AI Creation Card**: Natural language meme coin generation
- **Manual Creation Card**: Direct token creation with custom parameters
- **Token Management**: View, transfer, and manage your tokens
- **Avatar Selection**: Choose from various meme avatars
- **Responsive Design**: Works on desktop and mobile devices

## 🚀 Deployment

### Vercel Deployment

The project is configured for easy deployment on Vercel:

1. **Connect your repository** to Vercel
2. **Set environment variables** in Vercel dashboard
3. **Deploy automatically** on every push

The `vercel.json` configuration handles:
- Serverless function deployment
- API route mapping
- Environment variable management

### Manual Deployment

```bash
# Build the frontend
cd hedermemes
npm run build

# Deploy backend (if using different platform)
npm run build
```

## 🛡️ Security

- **Environment Variables**: Sensitive data stored in environment variables
- **CORS Configuration**: Proper CORS headers for API security
- **Input Validation**: Server-side validation for all API endpoints
- **Hedera Security**: Leverages Hedera's enterprise-grade security

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Hedera Hashgraph** for the blockchain infrastructure
- **Material-UI** for the beautiful UI components
- **OpenAI** for AI integration capabilities
- **Vercel** for hosting and deployment

## 📞 Support

- **Live Demo**: [https://hedermemes.vercel.app/](https://hedermemes.vercel.app/)
- **Demo Video**: [Watch Demo](https://www.loom.com/share/739a048ce91b43c3aefc9380ec8c5d19?sid=7b85c177-126d-4db5-a958-bd49d174b2b7)
- **Issues**: Create an issue in the GitHub repository

---

<div align="center">
  <p>Built with ❤️ on <a href="https://hedera.com/">Hedera</a></p>
  <p>⭐ Star this repository if you found it helpful!</p>
</div>
