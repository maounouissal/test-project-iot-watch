export default async function fetchLatestTemperature() {
  const response = await fetch('http://localhost:5000/data/latest');
  return await response.json();
}