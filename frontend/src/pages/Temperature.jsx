import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Content from '../components/Content';

function Temperature() {
    const [chartData, setChartData] = useState({
        labels: [],
        datasets: []
    });

    // Fonction pour récupérer l'historique depuis le Backend Python
    const fetchHistory = async () => {
        try {
            const response = await fetch("http://127.0.0.1:5000/api/history");
            const result = await response.json();

            if (result.lastTemperatures && result.lastTimestamps) {
                setChartData({
                    // Axe X : On transforme "2026-03-30T..." en "18:53"
                    labels: result.lastTimestamps.map(t => 
                        new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    ),
                    datasets: [
                        {
                            label: "Température (°C)",
                            data: result.lastTemperatures,
                            borderColor: "#f97316", // Orange Agri40
                            backgroundColor: "rgba(249, 115, 22, 0.2)",
                            fill: true,
                            tension: 0.4,
                            pointRadius: 4,
                        },
                    ],
                });
            }
        } catch (error) {
            console.error("Erreur lors de la récupération de l'historique:", error);
        }
    };

    // Charger les données au démarrage et rafraîchir toutes les 5 secondes
    useEffect(() => {
        fetchHistory();
        const interval = setInterval(fetchHistory, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="w-screen max-w-screen min-h-screen bg-zinc-50">
            <Header />
            {/* On passe chartData au composant Content */}
            <Content chartData={chartData} />
        </div>
    );
}

export default Temperature;