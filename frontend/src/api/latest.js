const fetchLatestTemperature = async () => {
  try {
    // Appel au Backend Flask
    const response = await fetch('http://localhost:5000/api/latest');

    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`);
    }

    const data = await response.json();

    // On renvoie TOUTES les données (y compris l'analyse SDBDIA)
    return {
      time: data.time,
      temperature: data.temperature,
      trend: data.trend,
      status: data.status, // Ajouté
      alert: data.alert     // Ajouté
    };

  } catch (error) {
    console.error("Erreur lors de la récupération :", error);
    return { 
      time: null, 
      temperature: null, 
      trend: "stable", 
      status: "Error", 
      alert: false 
    };
  }
};

export default fetchLatestTemperature;