import os
import traceback
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.routes import register, recognize, persons

app = FastAPI(title="Face Recognition API", version="1.0.0")

# ✅ CORS
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

# ✅ CHEMIN UPLOADS CORRIGÉ + VÉRIFICATION
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # Backend/
UPLOADS_PATH = os.path.join(BASE_DIR, "uploads")

print(f"📁 BASE_DIR: {BASE_DIR}")
print(f"📁 UPLOADS_PATH: {UPLOADS_PATH}")
print(f"✅ Dossier uploads existe: {os.path.exists(UPLOADS_PATH)}")

# ✅ Vérification et création dossier
if not os.path.exists(UPLOADS_PATH):
    os.makedirs(UPLOADS_PATH)
    print("📁 Créé dossier uploads")

app.mount("/uploads", StaticFiles(directory=UPLOADS_PATH), name="uploads")

app.include_router(register.router, prefix="/api")
app.include_router(recognize.router, prefix="/api")
app.include_router(persons.router, prefix="/api")

# ✅ DEBUG : Intercepter erreurs 500
@app.exception_handler(500)
async def global_exception_handler(request: Request, exc: Exception):
    print(f"❌ ERREUR 500: {exc}")
    print(f"📍 TRACEBACK:\n{traceback.format_exc()}")
    return {"error": "Erreur serveur", "details": str(exc)}

@app.get("/")
async def root():
    return {
        "message": "Face Recognition API ✅", 
        "uploads_path": UPLOADS_PATH,
        "exists": os.path.exists(UPLOADS_PATH)
    }
