from fastapi import APIRouter, UploadFile, File, Form
import shutil
import os
import uuid
import numpy as np
from app.services.face_service import calculate_embedding, add_person

router = APIRouter()
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/register")
async def register_person(
    name: str = Form(...),
    ville: str = Form(None),  # ✅ Optionnel
    role: str = Form(...),
    file: UploadFile = File(...)
):
    try:
        print(f"📋 DONNÉES: name={name}, ville={ville}, role={role}")
        
        # 1️⃣ Sauvegarde fichier
        file_extension = file.filename.split(".")[-1]
        unique_filename = f"{uuid.uuid4()}.{file_extension}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)
        
        print(f"📁 FICHIER: {file_path}")
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # 2️⃣ Calcul embedding ✅ CORRIGÉ
        print("🔍 Calcul embedding...")
        embedding = calculate_embedding(file_path)
        
        # ✅ TEST CORRECT numpy array
        if embedding is None:
            print("❌ AUCUN VISAGE détecté")
            return {"error": "Impossible de détecter un visage sur l'image."}
        
        print(f"✅ Embedding OK: shape={getattr(embedding, 'shape', 'unknown')}")
        
        # 3️⃣ DB
        ville_final = ville or "Antananarivo"
        print(f"💾 Sauvegarde DB: {name}, {role}, {ville_final}")
        add_person(name, role, ville_final, file_path, embedding)
        
        print("🎉 SUCCÈS TOTAL!")
        return {
            "message": "Personne enregistrée avec succès ✅",
            "name": name,
            "photo_path": file_path
        }
        
    except Exception as e:
        print(f"💥 ERREUR: {str(e)}")
        import traceback
        traceback.print_exc()
        return {"error": str(e)}
