import React, { useState, useEffect } from "react";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

// Custom hook for persisting state using localStorage
function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

function App() {
  const [search, setSearch] = useState(""); // input value for coin search
  const [coins, setCoins] = useLocalStorage("coins", []); // tracked coin list
  const [coinData, setCoinData] = useState({}); // info for each coin
  const [chartData, setChartData] = useState({}); // 7-day chart for each coin
  const [loadingCoins, setLoadingCoins] = useState([]); // track loading state
  const [errorCoins, setErrorCoins] = useState([]); // track errors for coins

  // Fetch data for each coin in the watchlist
  useEffect(() => {
    coins.forEach(async (c) => {
      if (!coinData[c] && !loadingCoins.includes(c)) {
        setLoadingCoins((prev) => [...prev, c]);
        try {
          const res = await axios.get(`https://api.coingecko.com/api/v3/coins/${c}`);
          setCoinData((prev) => ({ ...prev, [c]: res.data }));
          const chartRes = await axios.get(
            `https://api.coingecko.com/api/v3/coins/${c}/market_chart?vs_currency=usd&days=7`
          );
          const formatted = chartRes.data.prices.map((p) => ({
            date: new Date(p[0]).toLocaleDateString(),
            price: p[1],
          }));
          setChartData((prev) => ({ ...prev, [c]: formatted }));

          // Remove from error list if successful
          setErrorCoins((prev) => prev.filter((item) => item !== c));
        } catch {
          // Add coin to error list
          setErrorCoins((prev) => [...prev, c]);
        } finally {
          setLoadingCoins((prev) => prev.filter((item) => item !== c));
        }
      }
    });
    // eslint-disable-next-line
  }, [coins]);

  // Add coin function
  const addCoin = () => {
    const coinSearch = search.toLowerCase().trim();
    if (coinSearch === "") return;
    if (coins.includes(coinSearch)) {
      alert("Coin already tracked.");
      return;
    }
    setCoins([...coins, coinSearch]);
    setSearch("");
  };

  // Remove coin handler
  const removeCoin = (c) => {
    setCoins(coins.filter((x) => x !== c));
    setCoinData((prev) => {
      const copy = { ...prev };
      delete copy[c];
      return copy;
    });
    setChartData((prev) => {
      const copy = { ...prev };
      delete copy[c];
      return copy;
    });
    setErrorCoins((prev) => prev.filter((item) => item !== c));
  };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "1rem", fontFamily: "Arial" }}>
      <h1 style={{ textAlign: "center" }}>DeFi Dashboard</h1>

      <div
        style={{
          marginBottom: "1.5rem",
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        <input
          style={{ flexGrow: 1, minWidth: 200, padding: "0.5rem" }}
          type="text"
          placeholder="Enter coin (e.g. bitcoin)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") addCoin();
          }}
        />
        <button style={{ padding: "0.5rem 1rem" }} onClick={addCoin}>
          Add Coin
        </button>
      </div>

      <ul>
        {coins.length === 0 && <li>No coins tracked! Add one above.</li>}
        {coins.map((c) => (
          <li
            key={c}
            style={{
              marginBottom: 8,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong>{c}</strong>
            <button style={{ color: "red" }} onClick={() => removeCoin(c)}>
              Remove
            </button>
          </li>
        ))}
      </ul>

      {coins.map((c) => (
        <div
          key={c}
          style={{ marginTop: "2rem", borderBottom: "1px solid #eee", paddingBottom: 20 }}
        >
          {loadingCoins.includes(c) ? (
            <div>Loading {c}...</div>
          ) : errorCoins.includes(c) ? (
            <div style={{ color: "red" }}>
              Error loading data for "{c}". Please check the coin name or remove it.
            </div>
          ) : (
            coinData[c] && (
              <>
                <h2>
                  {coinData[c].name} ({coinData[c].symbol.toUpperCase()})
                </h2>
                <p>Price: ${coinData[c].market_data.current_price.usd}</p>
                <p>Market Cap: ${coinData[c].market_data.market_cap.usd}</p>
                <p>24h Change: {coinData[c].market_data.price_change_percentage_24h}%</p>
                <h3>7-Day Price Chart</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData[c] || []}>
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="price" stroke="#8884d8" />
                  </LineChart>
                </ResponsiveContainer>
              </>
            )
          )}
        </div>
      ))}
    </div>
  );
}

export default App;
