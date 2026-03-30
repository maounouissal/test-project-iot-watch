export default async function fetchTemperatureHistory() {
  const response = await fetch('http://localhost:5000/data/history');
  return await response.json();
}
