const fetchTemperatureHistory = async () => {
  try {
    // ON APPELLE TON BACKEND FLASK (Port 5000)
    const response = await fetch("http://127.0.0.1:5000/api/history");

    if (!response.ok) {
      throw new Error(`Erreur Backend: ${response.statusText}`);
    }

    const data = await response.json();

    // Ton Backend renvoie déjà "lastTimestamps" et "lastTemperatures"
    // On a juste à les retourner directement au composant Content.jsx
    return {
      lastTimestamps: data.lastTimestamps,
      lastTemperatures: data.lastTemperatures,
    };

  } catch (error) {
    console.error("Erreur lors de la récupération de l'historique:", error);
    // En cas d'erreur, on renvoie des listes vides pour éviter de faire crasher React
    return {
      lastTimestamps: [],
      lastTemperatures: [],
    };
  }
};

export default fetchTemperatureHistory;
