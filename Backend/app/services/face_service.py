import numpy as np
from deepface import DeepFace
from app.database.db import execute_query, fetch_one, fetch_all
import cv2
import tempfile 
import os     
import mediapipe as mp

def calculate_embedding(image_path: str) -> np.ndarray:
    """Calcule l'embedding d'une image donnée avec ArcFace."""
    try:
        result = DeepFace.represent(
            img_path=image_path,
            # model_name="ArcFace",
            # detector_backend="mtcnn",
         
             model_name="Facenet512",  # ← ARC FACE → FACENET512
            detector_backend="mtcnn",  # ← Garde identique
            enforce_detection=False
        )
        embedding = np.array(result[0]["embedding"], dtype=np.float64)
        return embedding
    except Exception as e:
        print(f"⚠️ Erreur lors du calcul de l'embedding : {e}")
        return None

def embedding_to_blob(embedding: np.ndarray) -> bytes:
    return embedding.tobytes()

def blob_to_embedding(blob: bytes) -> np.ndarray:
    return np.frombuffer(blob, dtype=np.float64)

def add_person(name: str, role: str, ville: str, photo_path: str, embedding: np.ndarray):
    """Enregistre une personne dans la base avec son embedding."""
    emb_blob = embedding_to_blob(embedding)
    query = """
    INSERT INTO persons (name, role, ville, photo_path, embedding)
    VALUES (?, ?, ?, ?, ?)
    """
    execute_query(query, (name, role, ville, photo_path, emb_blob))

def get_all_embeddings():
    """Retourne un dictionnaire {name: [embedding1, embedding2, ...]}"""
    rows = fetch_all("SELECT name, embedding FROM persons")
    dictionary = {}  # ✅ CORRIGÉ : "dictionary"
    for row in rows:
        name = row["name"]
        emb_blob = row["embedding"]
        emb_array = blob_to_embedding(emb_blob)
        if name not in dictionary:
            dictionary[name] = []
        dictionary[name].append(emb_array)
    return dictionary

def recognize_face(embedding_test: np.ndarray, threshold=0.75):
    """Compare un embedding avec tous les embeddings de la base."""
    dictionary = get_all_embeddings()  # ✅ Utilise dictionary corrigé
    if not dictionary:  # ✅ Vérification base vide
        return None
        
    for name, embeddings in dictionary.items():
        if not embeddings:  # ✅ Vérification embeddings vides
            continue
            
        distances = []
        for emb in embeddings:
            norm_test = np.linalg.norm(embedding_test)
            norm_emb = np.linalg.norm(emb)
            if norm_test == 0 or norm_emb == 0:  # ✅ Évite division zéro
                continue
            distance = 1 - np.dot(embedding_test, emb) / (norm_test * norm_emb)
            distances.append(distance)
        
        if distances:  # ✅ Vérifie distances non vide
            min_distance = min(distances)
            if min_distance < threshold:
                return name
    return None
class FaceTracker:
    def __init__(self):
        self.last_face = None
        self.last_time = 0
        self.stable_count = 0

tracker = FaceTracker()  # ← GLOBAL

def detect_faces(image_bytes):
    """✅ HAAR + TRACKING STABLE (ne saute plus !)"""
    global tracker
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if img is None:
        tracker.last_face = None
        return []
    
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    
    # Détection HAAR
    faces = face_cascade.detectMultiScale(
        gray, scaleFactor=1.05, minNeighbors=5, 
        minSize=(70, 70), maxSize=(450, 450)
    )
    
    current_time = cv2.getTickCount()
    
    if len(faces) > 0:
        # Plus grand visage
        faces = sorted(faces, key=lambda f: f[2]*f[3], reverse=True)
        x, y, w, h = faces[0]
        
        new_face = (x, y, w, h)
        
        # ✅ TRACKING : Vérifie si proche du précédent
        if tracker.last_face:
            prev_x, prev_y, prev_w, prev_h = tracker.last_face
            distance = ((x-prev_x)**2 + (y-prev_y)**2)**0.5
            size_diff = abs(w-prev_w)/max(w, prev_w)
            
            # Si proche (±20% taille/position) → STABILISE
            if distance < 50 and size_diff < 0.2:
                tracker.stable_count += 1
                if tracker.stable_count > 3:  # 3 frames stables
                    tracker.last_face = new_face
            else:
                tracker.stable_count = 0
                tracker.last_face = new_face
        else:
            tracker.last_face = new_face
            tracker.stable_count = 0
            
        if tracker.last_face:
            x, y, w, h = tracker.last_face
            
            # Marge 25%
            margin = int(0.25 * w)
            x_adj = max(0, x - margin)
            y_adj = max(0, y - margin)
            w_adj = min(img.shape[1] - x_adj, w + 2*margin)
            h_adj = min(img.shape[0] - y_adj, h + 2*margin)
            
            face_crop = img[y_adj:y_adj+h_adj, x_adj:x_adj+w_adj]
            
            print(f"📏 Face TRACKED: {w_adj}x{h_adj}px (stable: {tracker.stable_count})")
            return [{
                "x": int(x_adj), "y": int(y_adj), 
                "w": int(w_adj), "h": int(h_adj),
                "crop_image": face_crop
            }]
    
    tracker.last_face = None
    tracker.stable_count = 0
    print("🎯 HAAR: 0 visage(s)")
    return []

