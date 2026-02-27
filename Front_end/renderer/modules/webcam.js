// modules/webcam.js - VERSION DIRECT WEBSOCKET (PAS DE PRELOAD)
export class WebcamModule {
    constructor() {
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('overlay');
        this.ctx = this.canvas.getContext('2d');
        this.faceLabel = document.getElementById('face-name');
        this.statusLabel = document.querySelector('.detection-stats');

        this.socket = null;
        this.captureInterval = null;

        this.init();
    }

    async init() {
        await this.initWebcam();
        setTimeout(() => this.initSocket(), 500); // Délai pour DOM
    }

    async initWebcam() {
        try {
            console.log("🔄 Initialisation webcam...");
            
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user'
                }
            });

            this.video.srcObject = stream;
            console.log("✅ Stream webcam assigné");

            this.video.onloadedmetadata = () => {
                console.log("🎥 VIDEO READY:", this.video.videoWidth, "x", this.video.videoHeight);
                this.canvas.width = this.video.videoWidth;
                this.canvas.height = this.video.videoHeight;
                this.statusLabel.textContent = "Statut: Webcam active";
                
                // Force play
                this.video.play().then(() => {
                    console.log("▶️ Video PLAYED → Prêt pour frames !");
                }).catch(err => {
                    console.error("❌ Video play failed:", err);
                });
            };

            this.video.onloadeddata = () => {
                console.log("📹 VIDEO DATA LOADED:", this.video.readyState);
            };

        } catch (err) {
            console.error("❌ Erreur webcam:", err);
            this.statusLabel.textContent = "Statut: Webcam indisponible";
        }
    }

    initSocket() {
        console.log("🔌 DIRECT WebSocket → ws://127.0.0.1:8000/api/ws/recognize");
        
        this.socket = new WebSocket('ws://127.0.0.1:8000/api/ws/recognize');
        this.socket.binaryType = 'arraybuffer'; // BYTES CRITIQUE

        this.socket.onopen = (event) => {
            console.log("✅ WebSocket DIRECT connecté → START FRAMES");
            this.statusLabel.textContent = "Statut: Connecté au serveur";
            this.startSendingFrames(); // 🚀 DÉMARRAGE
        };

        this.socket.onmessage = (event) => {
            // Ignore bytes entrants (backend → client)
            if (event.data instanceof ArrayBuffer) {
                console.log("📦 Bytes reçus (ignore)");
                return;
            }
            
            try {
                const data = JSON.parse(event.data);
                console.log("📨 Message serveur:", data);
                this.handleServerMessage(data);
            } catch (err) {
                console.error("❌ Erreur parsing JSON:", err);
            }
        };

        this.socket.onerror = (error) => {
            console.error("❌ WebSocket error:", error);
            this.statusLabel.textContent = "Erreur WebSocket";
        };

        this.socket.onclose = (event) => {
            console.log("🔌 WebSocket fermé:", event.code, event.reason);
            this.statusLabel.textContent = "Statut: Déconnecté";
            if (this.captureInterval) {
                clearInterval(this.captureInterval);
                this.captureInterval = null;
            }
        };
    }

    startSendingFrames() {
        console.log("🚀 startSendingFrames() lancé - 2 FPS");
        
        if (this.captureInterval) {
            clearInterval(this.captureInterval);
        }

        this.captureInterval = setInterval(() => {
            // DEBUG ÉTAT
            const debugInfo = {
                videoReady: !!this.video?.videoWidth,
                socketReady: this.socket?.readyState === WebSocket.OPEN,
                videoWidth: this.video?.videoWidth || 0,
                videoHeight: this.video?.videoHeight || 0
            };
            console.log("📹 Frame capture:", debugInfo);

            // CHECKS
            if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
                console.warn("❌ Socket fermé, skip frame");
                return;
            }

            if (!this.video?.videoWidth || this.video.videoWidth === 0) {
                console.warn("❌ Video width=0, skip frame");
                return;
            }

            // CAPTURE FRAME
            const tempCanvas = document.createElement('canvas');
            const tempCtx = tempCanvas.getContext('2d');
            
            tempCanvas.width = this.video.videoWidth;
            tempCanvas.height = this.video.videoHeight;
            
            console.log("🎨 drawImage:", this.video.videoWidth, "x", this.video.videoHeight);
            tempCtx.drawImage(this.video, 0, 0);

            // ENVOI BYTES
            tempCanvas.toBlob((blob) => {
                console.log("📤 Blob créé:", blob?.size || 0, "bytes");
                if (!blob || blob.size === 0) {
                    console.warn("⚠️ Blob vide");
                    return;
                }

                blob.arrayBuffer().then((buffer) => {
                    console.log("🚀 Envoi bytes:", buffer.byteLength);
                    this.socket.send(buffer); // → Backend receive_bytes()
                }).catch(err => {
                    console.error("❌ Erreur arrayBuffer:", err);
                });
            }, 'image/jpeg', 0.7); // 70% qualité

        }, 500); // 2 FPS debug
    }

    handleServerMessage(data) {
        console.log("🎯 handleServerMessage:", data);
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Détection visages (rapide)
        if (data.faces_detected) {
            data.faces_detected.forEach(face => {
                this.drawBox(face, "#00ff88"); // Vert
            });
            
            this.faceLabel.textContent = data.faces_detected.length === 0 
                ? "Aucun visage détecté" 
                : `${data.faces_detected.length} visage(s) détecté(s)`;
        }

        // Reconnaissance (nom)
        if (data.faces_recognized) {
            data.faces_recognized.forEach(face => {
                this.drawBox(face, "#00ff88");
                this.drawName(face);
            });
            this.faceLabel.textContent = data.faces_recognized[0]?.name || "inconnu";
        }

        if (data.error) {
            console.error("❌ Erreur serveur:", data.error);
            this.statusLabel.textContent = "Erreur détection";
        }
    }

    drawBox(face, color) {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 4;
        this.ctx.strokeRect(face.x, face.y, face.w, face.h);
    }

    drawName(face) {
        this.ctx.fillStyle = "#00ff88";
        this.ctx.font = "bold 20px Arial";
        this.ctx.textAlign = "center";
        this.ctx.fillText(
            face.name || "inconnu",
            face.x + face.w / 2,
            face.y - 10
        );
        this.ctx.textAlign = "left";
    }

    stop() {
        console.log("🛑 WebcamModule.stop()");
        if (this.captureInterval) {
            clearInterval(this.captureInterval);
            this.captureInterval = null;
        }
        if (this.socket) {
            this.socket.close();
            this.socket = null;
        }
        if (this.video && this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(track => track.stop());
        }
    }
}
