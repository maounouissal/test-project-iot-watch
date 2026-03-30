import React, { useState, useEffect } from 'react';

/* Components */
import TemperatureCrad from "../components/TemperatureCrad";
import TemperatureChart from "../components/TemperatureChart";

/* API */
import fetchLatestTemperature from "../api/latest";
import fetchTemperatureHistory from "../api/history";

const Content = () => {
  // 1. États pour la température actuelle (Haut de page)
  const [latestTemperatureTime, setLatestTemperatureTime] = useState(null);
  const [latestTemperature, setLatestTemperature] = useState(null);
  const [temperatureTrend, setTemperatureTrend] = useState(null);
  
  // Nouveaux États pour le Status et l'Alerte (SDBDIA Bonus)
  const [latestStatus, setLatestStatus] = useState("Normal");
  const [latestAlert, setLatestAlert] = useState(false);

  // 2. État pour le graphique (Historique)
  const [temperatureData, setTemperatureData] = useState({
    labels: [],
    datasets: [
      {
        label: "Température (°C)",
        data: [],
        fill: true,
        borderColor: "#ff811f", // Orange Agri40
        backgroundColor: "rgba(255, 129, 31, 0.1)",
        tension: 0.4,
        pointRadius: 4,
      }
    ],
  });

  // Options du graphique
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: false,
      }
    }
  };

  // Fonction pour récupérer la dernière température et son analyse
  const getLatestTemperature = async () => {
    try {
      const data = await fetchLatestTemperature();
      if (data) {
        setLatestTemperatureTime(data.time);
        setLatestTemperature(data.temperature);
        setTemperatureTrend(data.trend);
        
        // On récupère les nouvelles données d'analyse du Backend
        setLatestStatus(data.status || "Normal"); 
        setLatestAlert(data.alert || false);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération du temps réel :", error);
    }
  }

  // Fonction pour récupérer l'historique
  const getTemperatureHistory = async () => {
    try {
      const data = await fetchTemperatureHistory();

      if (data && data.lastTemperatures && data.lastTimestamps) {
        setTemperatureData(prevState => ({
          ...prevState,
          labels: data.lastTimestamps.map(t => {
            const date = new Date(t);
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          }),
          datasets: [
            {
              ...prevState.datasets[0],
              data: data.lastTemperatures,
            },
          ],
        }));
      }
    } catch (error) {
      console.error("Erreur lors de la récupération de l'historique :", error);
    }
  }

  // Cycle de vie
  useEffect(() => {
    getLatestTemperature();
    getTemperatureHistory();

    const interval = setInterval(() => {
      getLatestTemperature();
      getTemperatureHistory();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-8 py-12 px-6">
      <div className="w-full flex flex-col gap-2 text-left">
        <h1 className="font-bold text-3xl text-gray-800 dark:text-white">
          Temperature Dashboard
        </h1>
        <p className="text-sm font-light text-gray-400">
          Monitor real-time temperature data and historical trends (SDBDIA Project)
        </p>
      </div>

      <div className="grid gap-4 grid-cols-1 xl:grid-cols-[384px_1fr]">
        {/* Composant de la carte (Chiffre actuel + Alertes) */}
        <TemperatureCrad
          time={latestTemperatureTime}
          temperature={latestTemperature}
          trend={temperatureTrend}
          status={latestStatus}
          alert={latestAlert}
        />

        {/* Composant du graphique (Courbe) */}
        <TemperatureChart
          chartData={temperatureData}
          chartOptions={chartOptions}
        />
      </div>
    </div>
  )
}

export default Content;
