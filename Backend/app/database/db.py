import sqlite3
from sqlite3 import Connection
import os

# Chemin vers la base de données (à la racine du backend)
DB_PATH = os.path.join(os.path.dirname(__file__), "face1_database.db")


def get_connection() -> Connection:
    """
    Crée et retourne une connexion SQLite à la base de données
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        # Permet d’avoir des dictionnaires plutôt que des tuples
        conn.row_factory = sqlite3.Row
        return conn
    except sqlite3.Error as e:
        print(f"Erreur de connexion SQLite : {e}")
        return None


def execute_query(query: str, params: tuple = ()):
    """
    Exécute une requête (INSERT, UPDATE, DELETE)
    """
    conn = get_connection()
    if conn:
        cursor = conn.cursor()
        cursor.execute(query, params)
        conn.commit()
        conn.close()


def fetch_all(query: str, params: tuple = ()):
    """
    Exécute une requête SELECT et retourne toutes les lignes
    """
    conn = get_connection()
    rows = []
    if conn:
        cursor = conn.cursor()
        cursor.execute(query, params)
        rows = cursor.fetchall()
        conn.close()
    return rows


def fetch_one(query: str, params: tuple = ()):
    """
    Exécute une requête SELECT et retourne une seule ligne
    """
    conn = get_connection()
    row = None
    if conn:
        cursor = conn.cursor()
        cursor.execute(query, params)
        row = cursor.fetchone()
        conn.close()
    return row