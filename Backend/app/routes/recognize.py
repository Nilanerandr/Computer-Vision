
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import logging
import cv2
import tempfile
import os
import asyncio
from app.services.face_service import calculate_embedding, recognize_face, detect_faces

router = APIRouter()
logging.basicConfig(level=logging.INFO)

recognition_active = False  # ← VARIABLE GLOBALE (AJOUTER LIGNE 12)

@router.websocket("/ws/recognize")
async def websocket_recognize(websocket: WebSocket):
    global recognition_active  # ← DÉCLARER GLOBAL (AJOUTER LIGNE 15)
    await websocket.accept()
    print("INFO:     connection open")
    
    try:
        while True:
            data = await websocket.receive_bytes()
            print(f"📥 Bytes reçus: {len(data)}")
            
            faces = detect_faces(data)
            print(f"🎯 {len(faces) if faces else 0} visage(s) détecté(s)")
            
            if not faces:
                await websocket.send_json({"faces_detected": []})
                continue
            
            # Carré vert IMMÉDIAT
            faces_coords = [{"x": f["x"], "y": f["y"], "w": f["w"], "h": f["h"]} for f in faces]
            await websocket.send_json({"faces_detected": faces_coords})
            print(f"📤 Carré vert: {len(faces_coords)}")
            
            # ✅ 1 SEULE reconnaissance (remplace ton for loop)
            if len(faces) > 0 and not recognition_active:
                recognition_active = True
                asyncio.create_task(recognize_single_face(faces[0], websocket))

    except WebSocketDisconnect:
        logging.info("Client déconnecté")
    except Exception as e:
        logging.error(f"Erreur WebSocket: {e}")

async def recognize_single_face(face, websocket):
    global recognition_active
    try:
        with tempfile.NamedTemporaryFile(suffix='.jpg', delete=False) as tmp_file:
            tmp_path = tmp_file.name
            cv2.imwrite(tmp_path, face["crop_image"])
        
        embedding = calculate_embedding(tmp_path)
        os.unlink(tmp_path)
        
        name = "inconnu"
        if embedding is not None:
            name = recognize_face(embedding) or "inconnu"
        
        face_result = {"x": face["x"], "y": face["y"], "w": face["w"], "h": face["h"], "name": name}
        await websocket.send_json({"faces_recognized": [face_result]})
        print(f"🎯 RECOGNU: {name}")
        
    except Exception as e:
        logging.error(f"Erreur reco: {e}")
    finally:
        recognition_active = False  # ← RESET après fin

