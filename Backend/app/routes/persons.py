from fastapi import APIRouter, HTTPException
import os
from app.database.db import fetch_all, fetch_one, execute_query

router = APIRouter()

# ==========================================
# 1️⃣ Lister toutes les personnes
# ==========================================
@router.get("/persons")
def get_all_persons():
    try:
        rows = fetch_all("SELECT id, name, role, ville, photo_path, created_at FROM persons")
        
        persons = []
        for row in rows:
            # ✅ DATE : accès direct row["colonne"]
            created_at = row["created_at"]
            if hasattr(created_at, 'strftime'):
                date_formatted = created_at.strftime("%d/%m/%Y")
            else:
                date_formatted = str(created_at)[:10]
            
            # ✅ PHOTO : accès direct row["photo_path"]
            photo_url = ""
            photo_path = row["photo_path"] if row["photo_path"] else None
            
            if photo_path:
                filename = os.path.basename(photo_path)
                # ✅ CHEMIN ABSOLU uploads
                uploads_dir = "/home/nilane/dev/COMPUTER_VISION/Backend/uploads"
                full_path = os.path.join(uploads_dir, filename)
                
                # ✅ URL COMPLÈTE Electron
                photo_url = f"http://127.0.0.1:8000/uploads/{filename}"
                
                # Vérification existence
                if not os.path.exists(full_path):
                    print(f"❌ Photo manquante: {full_path}")
                    photo_url = ""
            
            persons.append({
                "id": row["id"],
                "name": row["name"],
                "role": row["role"],
                "city": row["ville"] or "N/A",
                "photo": photo_url,  # ✅ URL complète
                "date": date_formatted
            })
        
        print(f"✅ {len(persons)} personnes: {[p['photo'] for p in persons]}")
        return persons
        
    except Exception as e:
        print(f"❌ Erreur persons.py: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ==========================================
# 2️⃣ Supprimer une personne
# ==========================================
@router.delete("/persons/{person_id}")
def delete_person(person_id: int):
    try:
        person = fetch_one("SELECT * FROM persons WHERE id=?", (person_id,))
        
        if not person:
            raise HTTPException(status_code=404, detail="Personne non trouvée")

        # ✅ Suppression photo (chemin direct)
        photo_path = person["photo_path"]
        if photo_path and os.path.exists(photo_path):
            try:
                os.remove(photo_path)
                print(f"✅ Photo supprimée: {photo_path}")
            except Exception as e:
                print(f"⚠️ Erreur suppression photo: {e}")

        execute_query("DELETE FROM persons WHERE id=?", (person_id,))
        print(f"✅ Supprimé ID: {person_id}")
        
        return {"message": "Personne supprimée ✅"}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Erreur suppression: {e}")
        raise HTTPException(status_code=500, detail=str(e))
