// const { contextBridge } = require("electron");

// const API_BASE_URL = "http://127.0.0.1:8000/api";  
// const WS_BASE_URL = "ws://127.0.0.1:8000/api/ws/recognize";

// contextBridge.exposeInMainWorld("api", {

//     /* =========================
//        HTTP REQUESTS (inchangé)
//     ==========================*/

//     async getPersons() {
//         try {
//             const response = await fetch(`${API_BASE_URL}/persons`);
//             if (!response.ok) {
//                 throw new Error("Erreur récupération personnes");
//             }
//             return await response.json();
//         } catch (error) {
//             console.error("GET persons error:", error);
//             throw error;
//         }
//     },

//     /* =========================
//        WEBSOCKET CORRIGÉ + DEBUG
//     ==========================*/

//     createFaceSocket(onMessageCallback, onErrorCallback) {
//         console.log("🔌 preload.js: createFaceSocket appelé");  // DEBUG #1
        
//         const socket = new WebSocket(WS_BASE_URL);

//         // ✅ CRITIQUE : Backend attend BYTES
//         socket.binaryType = "arraybuffer";

//         // ✅ DEBUG #2 : Événements détaillés
//         socket.onopen = () => {
//             console.log("🔗 preload.js: WebSocket ONOPEN déclenché");  // ← MANQUANT !
//         };

//         socket.onmessage = (event) => {
//             try {
//                 // ✅ BYTES (ignore) vs JSON (relaye)
//                 if (event.data instanceof ArrayBuffer) {
//                     console.log("📦 preload.js: Bytes reçus (ignore)");
//                     return;
//                 }
                
//                 const data = JSON.parse(event.data);
//                 console.log("📨 preload.js: Message relayé →", data);
                
//                 if (onMessageCallback) {
//                     onMessageCallback(data);
//                 }
//             } catch (err) {
//                 console.error("Erreur parsing WS data:", err);
//             }
//         };

//         socket.onerror = (error) => {
//             console.error("❌ preload.js WebSocket error:", error);
//             if (onErrorCallback) {
//                 onErrorCallback(error);
//             }
//         };

//         socket.onclose = () => {
//             console.log("🔌 preload.js: WebSocket fermé");
//         };

//         return socket; // Renderer fera socket.send(buffer)
//     }
// });
