// app.js - Gestionnaire principal (DYNAMIQUE)
import { WebcamModule } from './modules/webcam.js';
import { FormModule } from './modules/form.js';
import { DatagridModule } from './modules/datagrid.js';

class FaceApp {
    constructor() {
        // ✅ SUPPRIMÉ : données statiques
        this.persons = [];  // Vide → rempli depuis backend
        
        // ✅ CHARGEMENT ASYNCHRONE depuis API
        this.loadPersons();

        this.webcamModule = new WebcamModule();
        this.formModule = new FormModule(this.persons, this);
        this.datagridModule = new DatagridModule(this.persons, this);

        this.initTabs();
        this.initKeyboardShortcuts();
    }

    // ✅ NOUVEAU : Charge depuis backend
    async loadPersons() {
        try {
            const response = await fetch('http://127.0.0.1:8000/api/persons');
            if (response.ok) {
                this.persons = await response.json();
                this.datagridModule.renderDatagrid();
                console.log("📋 Personnes chargées:", this.persons.length);
            }
        } catch (error) {
            console.warn("⚠️ Impossible de charger personnes:", error);
            this.persons = [];  // Liste vide si erreur
        }
    }

    initTabs() {
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const targetTab = tab.dataset.tab;
                this.switchTab(targetTab);
            });
        });
    }

    switchTab(targetTab) {
        document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        document.querySelector(`[data-tab="${targetTab}"]`).classList.add('active');
        document.getElementById(`${targetTab}-tab`).classList.add('active');
    }

    addPerson(person) {
        this.persons.unshift(person);
        if (this.datagridModule) {
            this.datagridModule.renderDatagrid();
        }
    }

    deletePerson(id) {
        this.persons = this.persons.filter(p => p.id != id);
        if (this.datagridModule) {
            this.datagridModule.renderDatagrid();
        }
    }

    initKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case '1': this.switchTab('webcam'); break;
                    case '2': this.switchTab('add'); break;
                    case '3': this.switchTab('list'); break;
                }
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new FaceApp();
});
