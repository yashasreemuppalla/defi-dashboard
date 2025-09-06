
# DeFi Dashboard

A React-based dashboard to track cryptocurrency prices and 7-day trends using the CoinGecko API.  
Users can add/remove coins, see price, market cap, 24h change, and view interactive charts.  

## Installation

1. Clone the repository:

```bash
git clone https://github.com/yashasreemuppalla/defi-dashboard.git
cd defi-dashboard
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm start
```

The app will run at:  
- Local: http://localhost:3000  
- On your network: http://<your-local-ip>:3000  

## Features

- Add/remove cryptocurrencies by name  
- Display current price, market cap, 24h price change  
- Interactive 7-day price charts  
- Persists selected coins across sessions using localStorage  
- Handles loading and error states  

## Tech Stack

- React  
- Axios (for API calls)  
- Recharts (for charts)  
- CoinGecko API (for crypto data)  

## License

MIT License
