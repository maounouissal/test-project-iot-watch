import os
import time
import threading
import sqlite3
import schedule
import numpy as np
import pandas as pd
from flask_cors import CORS
from dotenv import load_dotenv
from datetime import datetime, timedelta
from sklearn.preprocessing import MinMaxScaler
from flask import Flask, jsonify, request, send_from_directory
from services.weather_fetcher import *
from models import *

load_dotenv()
app = Flask(__name__)
CORS(app)

# Configuration
UPDATE_INTERVAL_SECONDS = 1
PREDICTION_UPDATE_HOURS = 24

# Initialisation de la base de données au démarrage
init_db()

def run_background_services():
    def temperature_updater():
        """Met à jour les données météo en boucle chaque seconde"""
        while True:
            try:
                get_current_temperature()
                time.sleep(UPDATE_INTERVAL_SECONDS)
            except Exception as e:
                print(f"Error in temperature updater: {str(e)}")
                time.sleep(1)
    
    def scheduler():
        """Planifie les prédictions IA et le nettoyage des données"""
        schedule.every().day.at("00:00").do(update_all_predictions)
        schedule.every().day.at("00:00").do(purge_old_data)
        
        print("Calcul initial des prédictions (Modèle Deep Learning)...")
        update_all_predictions()        
        while True:
            try:
                schedule.run_pending()
                time.sleep(1)
            except Exception as e:
                print(f"Error in scheduler: {str(e)}")
                time.sleep(1)
    
    # Lancement des threads en arrière-plan
    threading.Thread(target=temperature_updater, daemon=True).start()
    threading.Thread(target=scheduler, daemon=True).start()
    print("Services d'arrière-plan démarrés avec succès")

# --- ROUTES API ---

@app.route('/api/latest', methods=['GET']) 
def get_latest_temperature_endpoint():
    """Récupère la dernière température avec ANALYSE DE STATUS (Hot/Cold)"""
    latitude = request.args.get('latitude', DEFAULT_LATITUDE)
    longitude = request.args.get('longitude', DEFAULT_LONGITUDE)
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('''
        SELECT * FROM temperature_data
        WHERE latitude = ? AND longitude = ?
        ORDER BY timestamp DESC
        LIMIT 1
        ''', (latitude, longitude))
        
        latest = cursor.fetchone()
        
        # Si la DB est vide, on récupère en direct
        if not latest:
            temp = get_current_temperature()
            timestamp = datetime.now().isoformat()
        else:
            temp = float(latest['temperature'])
            timestamp = latest['timestamp']

        # --- LOGIQUE D'ANALYSE (SDBDIA Bonus) ---
        status = "Normal"
        alert = False
        if temp > 25: 
            status = "Hot"
            if temp > 28: alert = True # Alerte critique
        elif temp < 15: 
            status = "Cold"

        return jsonify({
            "time": timestamp,
            "temperature": temp,
            "status": status,
            "alert": alert,
            "trend": "stable", # On pourrait calculer la tendance réelle ici
            "is_live": True
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()

@app.route('/api/history', methods=['GET'])
def get_temperature_history():
    """Historique des 10 derniers points pour le graphique React"""
    latitude = request.args.get('latitude', DEFAULT_LATITUDE)
    longitude = request.args.get('longitude', DEFAULT_LONGITUDE)
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('''
        SELECT timestamp, temperature
        FROM temperature_data
        WHERE latitude = ? AND longitude = ?
        ORDER BY timestamp DESC
        LIMIT 10
        ''', (latitude, longitude))
        
        rows = cursor.fetchall()
        
        # On inverse pour l'ordre chronologique (gauche à droite sur le graph)
        timestamps = [row['timestamp'] for row in rows][::-1]
        temperatures = [float(row['temperature']) for row in rows][::-1]
        
        return jsonify({
            "lastTimestamps": timestamps,
            "lastTemperatures": temperatures,
            "count": len(temperatures)
        })
    finally:
        conn.close()

# Garde tes autres routes (/api/predict, /api/weekly-stats, /api/forecast) ici...

if __name__ == "__main__":
    run_background_services()
    # On écoute sur toutes les interfaces (important pour Docker/Remote)
    app.run(host="0.0.0.0", port=5000, debug=False)  