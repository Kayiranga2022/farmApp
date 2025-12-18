import React, { useEffect, useState } from "react";
import Layout from "../components/Layout/Layout";
import { Link } from "react-router-dom";
import { FaUsers, FaSeedling, FaMapMarkedAlt, FaChartLine } from "react-icons/fa";
import api from "../api/api";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

// 🔐 ROLE
const role = localStorage.getItem("role");

// 📊 CARD CONFIG WITH ROLES
const cardsConfig = [
  {
    title: "Total Users",
    key: "users",
    icon: <FaUsers />,
    color: "blue",
    link: "/users",
    roles: ["ADMIN"],
  },
  {
    title: "Active Farms",
    key: "farms",
    icon: <FaSeedling />,
    color: "green",
    link: "/farms",
    roles: ["ADMIN", "FARMER"],
  },
  {
    title: "Field Locations",
    key: "locations",
    icon: <FaMapMarkedAlt />,
    color: "red",
    link: "/locations",
    roles: ["ADMIN"],
  },
];

const colorMap = {
  blue: "bg-blue-100 text-blue-600",
  green: "bg-green-100 text-green-600",
  red: "bg-red-100 text-red-600",
};

const cardColorsChart = {
  users: "#3B82F6",
  farms: "#10B981",
  locations: "#EF4444",
};

export default function DashboardPage() {
  const [counts, setCounts] = useState({ users: 0, farms: 0, locations: 0 });
  const [sparkData, setSparkData] = useState({ users: [], farms: [], locations: [] });
  const [farmData, setFarmData] = useState({ labels: [], datasets: [] });

  useEffect(() => {
    fetchCounts();
    fetchFarmActivity();
  }, []);

  const fetchCounts = async () => {
    try {
      const requests = [];

      if (role === "ADMIN") {
        requests.push(api.get("/users?page=0&size=1"));
        requests.push(api.get("/locations?page=0&size=1"));
      }

      requests.push(api.get("/farms?page=0&size=1"));

      const responses = await Promise.all(requests);

      setCounts({
        users: role === "ADMIN" ? responses[0]?.data.totalElements || 0 : 0,
        farms: responses[responses.length - 1]?.data.totalElements || 0,
        locations: role === "ADMIN" ? responses[1]?.data.totalElements || 0 : 0,
      });

      setSparkData({
        users: Array.from({ length: 7 }, () => Math.floor(Math.random() * 10)),
        farms: Array.from({ length: 7 }, () => Math.floor(Math.random() * 5)),
        locations: Array.from({ length: 7 }, () => Math.floor(Math.random() * 3)),
      });
    } catch (err) {
      console.error("Dashboard count error:", err);
    }
  };

  const fetchFarmActivity = async () => {
    try {
      const res = await api.get("/farms?page=0&size=100");
      const farms = res.data.content || [];

      const monthCounts = Array(12).fill(0);
      farms.forEach((farm) => {
        if (farm.createdAt) {
          const month = new Date(farm.createdAt).getMonth();
          monthCounts[month]++;
        }
      });

      setFarmData({
        labels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
        datasets: [
          {
            label: "Farms Added",
            data: monthCounts,
            backgroundColor: "#10B981",
            borderRadius: 6,
          },
        ],
      });
    } catch (err) {
      console.error("Farm activity error:", err);
    }
  };

  return (
    <Layout>
      <h2 className="text-3xl font-extrabold mb-8 text-gray-800">Overview</h2>

      {/* CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        {cardsConfig
          .filter((card) => card.roles.includes(role))
          .map((card) => (
            <Link key={card.key} to={card.link}>
              <div className="bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-full ${colorMap[card.color]}`}>
                    <span className="text-2xl">{card.icon}</span>
                  </div>
                  <div>
                    <h3 className="text-sm text-gray-500 uppercase">{card.title}</h3>
                    <p className="text-3xl font-bold">{counts[card.key]}</p>
                  </div>
                </div>

                <div className="mt-3 h-12">
                  <Line
                    data={{
                      labels: sparkData[card.key].map((_, i) => i),
                      datasets: [
                        {
                          data: sparkData[card.key],
                          borderColor: cardColorsChart[card.key],
                          borderWidth: 2,
                        },
                      ],
                    }}
                    options={{ responsive: true, plugins: { legend: { display: false } } }}
                  />
                </div>
              </div>
            </Link>
          ))}
      </div>

      {/* CHART */}
      <div className="bg-white shadow-lg rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <FaChartLine /> Farm Activity Trend
        </h3>
        <div className="h-80">
          <Bar data={farmData} />
        </div>
      </div>
    </Layout>
  );
}
