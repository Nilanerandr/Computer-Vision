from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from app.routes import register,recognize,persons

#1-Creation des de l appplication FastAPI

app = FastAPI(
  title="Face Recognition API",
  description="API pour la reconnaissance faciale utilisant DeepFace",
  version="1.0.0",
)

# 2-Montage du dossier uploads pour rendre les images accessibles
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# 3-Inclusion des routeurs pour les différentes fonctionnalités
app.include_router(register.router, prefix="/api")
app.include_router(recognize.router, prefix="/api")
app.include_router(persons.router, prefix="/api")




