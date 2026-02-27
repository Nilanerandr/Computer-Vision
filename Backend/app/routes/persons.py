from fastapi import APIRouter, HTTPException
import os

from app.database.db import fetch_all, fetch_one, execute_query

router = APIRouter()


# ==========================================
# 1️⃣ Lister toutes les personnes
# ==========================================
@router.get("/persons")
def get_all_persons():
    rows = fetch_all("SELECT id, name, role, ville, photo_path, created_at FROM persons")

    persons = []
    for row in rows:
        persons.append({
            "id": row["id"],
            "name": row["name"],
            "role": row["role"],
            "ville": row["ville"],
            "photo_path": row["photo_path"],
            "created_at": row["created_at"]
        })

    return persons


# ==========================================
# 2️⃣ Supprimer une personne
# ==========================================
@router.delete("/persons/{person_id}")
def delete_person(person_id: int):
    # Vérifier si la personne existe
    person = fetch_one("SELECT * FROM persons WHERE id=?", (person_id,))
    
    if not person:
        raise HTTPException(status_code=404, detail="Personne non trouvée")

    # Supprimer la photo du disque
    photo_path = person["photo_path"]
    if os.path.exists(photo_path):
        os.remove(photo_path)

    # Supprimer de la base
    execute_query("DELETE FROM persons WHERE id=?", (person_id,))

    return {"message": "Personne supprimée avec succès ✅"}