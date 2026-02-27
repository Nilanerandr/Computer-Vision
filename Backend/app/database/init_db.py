import sqlite3
import os
import numpy as np

# Chemin vers la base de données
DB_PATH = os.path.join(os.path.dirname(__file__), "face1_database.db")


def init_db():
    """Crée la base SQLite et la table persons complète"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # Création de la table complète
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS persons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT,
        ville TEXT,
        photo_path TEXT NOT NULL,
        embedding BLOB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()
    conn.close()
    print("✅ Base de données initialisée avec la table persons complète.")


if __name__ == "__main__":
    init_db()
