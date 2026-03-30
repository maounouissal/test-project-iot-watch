import React from "react";
import { Thermometer, AlertTriangle, CheckCircle } from "lucide-react"; // Si tu utilises lucide-react

const TemperatureCrad = ({ time, temperature, status, alert }) => {
  // Définition des couleurs selon l'état
  const getStatusStyles = () => {
    if (alert) return "border-red-500 bg-red-50 text-red-700";
    if (status === "Hot") return "border-orange-400 bg-orange-50 text-orange-700";
    if (status === "Cold") return "border-blue-400 bg-blue-50 text-blue-700";
    return "border-gray-200 bg-white text-gray-800";
  };

  return (
    <div className={`flex flex-col gap-4 p-6 rounded-2xl border-[1px] transition-all duration-500 ${getStatusStyles()}`}>
      <div className="flex justify-between items-start">
        <div className="p-3 rounded-lg bg-white shadow-sm">
          <Thermometer size={24} className={alert ? "text-red-500" : "text-orange-500"} />
        </div>
        
        {/* Badge de Status */}
        <div className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/50 border border-current">
          {alert ? <AlertTriangle size={14} /> : <CheckCircle size={14} />}
          {status || "Normal"}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium opacity-70">Current Temperature</h3>
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-bold">{temperature ? temperature.toFixed(1) : "--"}</span>
          <span className="text-xl font-semibold">°C</span>
        </div>
      </div>

      <div className="pt-2 border-t border-current/10 text-xs opacity-60">
        Last update: {time ? new Date(time).toLocaleTimeString() : "Syncing..."}
      </div>
      
      {alert && (
        <div className="animate-pulse flex items-center gap-2 text-xs font-bold text-red-600 mt-1">
          <AlertTriangle size={14} /> CRITICAL HEAT ALERT
        </div>
      )}
    </div>
  );
};

export default TemperatureCrad;
