"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

type CountryMetrics = {
  name: string;
  code: string;
  population: number | null;
  gdp: number | null;
  dust: number | null;
  production: number | null;
};

export default function Home() {
  const [countries, setCountries] = useState<CountryMetrics[]>([]);
  const [time, setTime] = useState<string>("");

  // ⏰ Clock
  useEffect(() => {
    const interval = setInterval(
      () => setTime(new Date().toLocaleTimeString()),
      1000
    );
    return () => clearInterval(interval);
  }, []);

  // 🌍 APIs
  async function fetchPopulation(code: string) {
    try {
      const res = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
      const json = await res.json();
      return json[0]?.population ?? null;
    } catch {
      return null;
    }
  }

  async function fetchGdpPerCapitaByCountryCode(code: string) {
    try {
      const res = await fetch(
        `https://api.worldbank.org/v2/country/${code}/indicator/NY.GDP.PCAP.CD?format=json&date=2020:2023`
      );
      if (!res.ok) throw new Error("Failed GDP fetch");
      const json = await res.json();

      if (!Array.isArray(json) || json.length < 2 || !Array.isArray(json[1]))
        return null;

      for (const item of json[1]) {
        if (item.value !== null && typeof item.value === "number")
          return Math.round(item.value);
      }
      return null;
    } catch (err) {
      console.error("GDP fetch error", err);
      return null;
    }
  }

  async function fetchDust(city: string) {
    try {
      // Replace YOUR_API_KEY with your OpenWeather API key
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=33.6844&lon=73.0479&appid=YOUR_API_KEY`
      );
      if (!res.ok) throw new Error("Failed dust fetch");
      const json = await res.json();
      return json?.list?.[0]?.main?.aqi ?? null;
    } catch {
      return null;
    }
  }

  async function updateMetricsForCountry(name: string, code: string) {
    const population = await fetchPopulation(code);
    const gdp = await fetchGdpPerCapitaByCountryCode(code);
    const dust = await fetchDust(name);
    const production = Math.floor(Math.random() * 1000); // fake production

    return { name, code, population, gdp, dust, production };
  }

  // 🌐 Load data for Pakistan + World
  useEffect(() => {
    async function load() {
      const list = [
        { name: "Pakistan", code: "PK" },
        { name: "India", code: "IN" },
        { name: "China", code: "CN" },
        { name: "USA", code: "US" },
        { name: "France", code: "FR" },
      ];

      const results: CountryMetrics[] = [];
      for (const c of list) {
        results.push(await updateMetricsForCountry(c.name, c.code));
      }
      setCountries(results);
    }
    load();
  }, []);

  // 📊 Chart Data
  const dustChart = {
    labels: countries.map((c) => c.name),
    datasets: [
      {
        label: "Dust/AQI",
        data: countries.map((c) => c.dust ?? 0),
        borderColor: "#a78bfa",
        backgroundColor: "rgba(167, 139, 250, 0.4)",
      },
    ],
  };

  const gdpChart = {
    labels: countries.map((c) => c.name),
    datasets: [
      {
        label: "GDP per capita (USD)",
        data: countries.map((c) => c.gdp ?? 0),
        backgroundColor: "rgba(139, 92, 246, 0.6)",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-900 via-black to-purple-950 text-white p-8">
      {/* Header */}
      <motion.h1
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1 }}
        className="text-5xl font-extrabold text-center mb-6 text-purple-300"
      >
        🌍 Pakistan & World AI Dashboard
      </motion.h1>
      <p className="text-center text-lg text-gray-300 mb-10">
        Created by <span className="text-purple-400 font-bold">Sheeza</span>
      </p>

      {/* Clock */}
      <div className="bg-purple-800 p-4 rounded-xl shadow-lg mb-8 flex items-center justify-center gap-3">
        ⏰ <span className="text-2xl">{time || "Loading..."}</span>
      </div>

      {/* Country Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {countries.map((c, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.2 }}
            className="bg-white/10 p-6 rounded-3xl shadow-xl border border-purple-500"
          >
            <h2 className="text-2xl font-bold text-purple-300">{c.name}</h2>
            <p>👥 Population: {c.population?.toLocaleString() ?? "N/A"}</p>
            <p>💰 GDP: ${c.gdp?.toLocaleString() ?? "N/A"}</p>
            <p>🌪 Dust: {c.dust ?? "N/A"}</p>
            <p>🏭 Production: {c.production}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <div className="bg-white/10 p-6 rounded-2xl shadow-xl border border-purple-500">
          <h2 className="text-xl font-bold mb-4 text-purple-300">
            🌪 Dust Levels
          </h2>
          <Line data={dustChart} />
        </div>
        <div className="bg-white/10 p-6 rounded-2xl shadow-xl border border-purple-500">
          <h2 className="text-xl font-bold mb-4 text-purple-300">
            💰 GDP per Capita
          </h2>
          <Bar data={gdpChart} />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white/10 p-6 rounded-3xl shadow-2xl border border-purple-500 overflow-x-auto">
        <h2 className="text-2xl font-bold text-purple-300 mb-4">
          📊 Country Comparison
        </h2>
        <table className="w-full text-left text-gray-200">
          <thead>
            <tr className="border-b border-purple-400">
              <th className="p-2">Country</th>
              <th className="p-2">Population</th>
              <th className="p-2">GDP</th>
              <th className="p-2">Dust</th>
              <th className="p-2">Production</th>
            </tr>
          </thead>
          <tbody>
            {countries.map((c, i) => (
              <tr
                key={i}
                className="border-b border-purple-800 hover:bg-purple-900/50"
              >
                <td className="p-2">{c.name}</td>
                <td className="p-2">
                  {c.population?.toLocaleString() ?? "N/A"}
                </td>
                <td className="p-2">${c.gdp?.toLocaleString() ?? "N/A"}</td>
                <td className="p-2">{c.dust ?? "N/A"}</td>
                <td className="p-2">{c.production}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <footer className="text-center text-gray-400 mt-12 text-sm">
        ⚡ Powered by AI • Built with ❤️ by Sheeza
      </footer>
    </div>
  );
}
