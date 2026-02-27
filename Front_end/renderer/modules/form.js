// modules/form.js - VERSION FINALE FONCTIONNELLE
export class FormModule {
    constructor(persons, app) {  // ✅ 2 PARAMÈTRES comme index.js
        console.log("FormModule init - app:", app);  // DEBUG
        this.app = app;
        this.personForm = document.getElementById('person-form');
        this.photoInput = document.getElementById('photo');
        this.previewImg = document.getElementById('preview-img');
        this.imagePreview = document.getElementById('image-preview');
        this.uploadPlaceholder = document.querySelector('.upload-placeholder');
        this.faceLabel = document.getElementById('face-name');
        this.init();
    }

    init() {
        this.photoInput.addEventListener('change', (e) => this.handlePhotoChange(e));
        this.personForm.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    handlePhotoChange(e) {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                this.previewImg.src = ev.target.result;
                this.previewImg.style.display = 'block';
                this.imagePreview.style.borderColor = '#10b981';
                this.uploadPlaceholder.style.display = 'none';
            };
            reader.readAsDataURL(file);
        }
    }

    async handleSubmit(e) {
        e.preventDefault();

        const name = document.getElementById('name').value.trim();
        const city = document.getElementById('city').value.trim();
        const role = document.getElementById('role').value;
        const file = this.photoInput.files[0];

        if (!name || !role || !file) {
            alert('Remplissez tous les champs obligatoires');
            return;
        }

        const formData = new FormData();
        formData.append('name', name);
        formData.append('ville', city || '');
        formData.append('role', role);
        formData.append('file', file);

        console.log("📤 Envoi FormData:");
        for (let pair of formData.entries()) {
            console.log(pair[0], pair[1]);
        }

        try {
            const response = await fetch('http://127.0.0.1:8000/api/register', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail?.[0]?.msg || 'Erreur backend');
            }

            const result = await response.json();
            console.log("✅ Backend response:", result);

            // Création personne
            const newPerson = {
                id: Date.now(),
                name: result.name || name,
                city: city || 'Non renseignée',
                role: role,
                date: new Date().toLocaleDateString('fr-FR'),
                photo: result.photo_path ? `http://127.0.0.1:8000/${result.photo_path}` : ''
            };

            // ✅ GESTION ROBUSTE addPerson ET switchTab
            try {
                console.log("🚀 DEBUG app methods:", {
                    hasAddPerson: typeof this.app?.addPerson === 'function',
                    hasSwitchTab: typeof this.app?.switchTab === 'function'
                });
                
                if (this.app?.addPerson) {
                    this.app.addPerson(newPerson);
                    console.log("✅ Liste mise à jour");
                }
                
                if (this.app?.switchTab) {
                    this.app.switchTab('list');
                    console.log("✅ Onglet changé");
                }
                
            } catch (frontendError) {
                console.warn("⚠️ Frontend erreur (ignore):", frontendError);
                // Fallback manuel
                const listTab = document.querySelector('.nav-tab[data-tab="list"]');
                if (listTab) listTab.click();
            }

            // Reset formulaire
            this.personForm.reset();
            this.previewImg.style.display = 'none';
            this.imagePreview.style.borderColor = 'var(--gray-200)';
            this.uploadPlaceholder.style.display = 'flex';

            // Succès UI
            this.faceLabel.textContent = `${name} enregistré !`;
            setTimeout(() => {
                this.faceLabel.textContent = 'Aucun visage détecté';
            }, 3000);

            console.log("🎉 Enregistrement 100% réussi !");

        } catch (err) {
            console.error("💥 Erreur backend/frontend:", err);
            alert(`Erreur: ${err.message}`);
        }
    }
}
