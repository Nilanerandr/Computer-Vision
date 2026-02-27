import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "face1_database.db")

def clear_table():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("DELETE FROM persons")

    conn.commit()
    conn.close()

    print("✅ Toutes les données ont été supprimées.")

if __name__ == "__main__":
    clear_table()