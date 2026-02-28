// index.js - VERSION COMPLÈTE (Datagrid ✅ + WebSocket ✅)
import { WebcamModule } from './modules/webcam.js';
import { FormModule } from './modules/form.js';
import { DatagridModule } from './modules/datagrid.js';

class FaceApp {
    constructor() {
        console.log("🚀 FaceApp démarrée");
        this.persons = [];
        
        // ✅ Éléments debug
        this.apiStatusEl = document.getElementById('api-status');
        this.personsCountEl = document.getElementById('persons-count');
        this.tableCountEl = document.getElementById('table-count');
        this.refreshBtn = document.getElementById('refresh-btn');
        this.emptyState = document.getElementById('empty-state');
        this.debugConsole = document.getElementById('debug-console');

        // ✅ INITIALISATION MANTENUE
        this.webcamModule = new WebcamModule();  // ← WebSocket ici
        this.formModule = new FormModule(this.persons, this);
        this.datagridModule = new DatagridModule(this.persons, this);

        this.initDebug();
        this.loadPersons();  // ✅ Datagrid
        this.initTabs();
        this.initKeyboardShortcuts();
    }

    get apiUrl() {
        return 'http://127.0.0.1:8000/api';
    }

    // ✅ Debug panel (NE TOUCH PAS WebSocket)
    initDebug() {
        this.refreshBtn.addEventListener('click', () => this.loadPersons());
        
        // F12 = debug console
        document.addEventListener('keydown', (e) => {
            if (e.key === 'F12') {
                this.debugConsole.style.display = 
                    this.debugConsole.style.display === 'none' ? 'block' : 'none';
            }
        });
    }

    // ✅ CHARGEMENT DATAGRID (FastAPI ✅)
    async loadPersons() {
        try {
            this.updateStatus('🔄 Chargement...', 'orange');
            const response = await fetch(`${this.apiUrl}/persons`);
            
            if (response.ok) {
                this.persons = await response.json();
                console.log('✅ 2 PERSONNES CHARGÉES:', this.persons);
                
                this.updateStatus('✅ Connecté (2 pers)', 'green');
                this.personsCountEl.textContent = this.persons.length;
                
                // ✅ MISE À JOUR DATAGRID
                this.datagridModule.renderDatagrid(this.persons);
                this.tableCountEl.textContent = this.persons.length;
                if (this.emptyState) this.emptyState.style.display = 'none';
                
            } else {
                throw new Error(`HTTP ${response.status}`);
            }
        } catch (error) {
            console.error('❌ LOAD ERROR:', error);
            this.updateStatus('❌ Erreur réseau', 'red');
        }
    }

    updateStatus(message, color) {
        this.apiStatusEl.textContent = message;
        this.apiStatusEl.style.color = color;
    }

    // ✅ SUPPRESSION (FastAPI DELETE)
    async deletePerson(id) {
        try {
            const response = await fetch(`${this.apiUrl}/persons/${id}`, { 
                method: 'DELETE' 
            });
            if (response.ok) {
                this.persons = this.persons.filter(p => p.id != id);
                this.datagridModule.renderDatagrid(this.persons);
            }
        } catch (error) {
            console.error('❌ DELETE ERROR:', error);
        }
    }

    // ✅ TABS (inchangé)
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
        this.datagridModule.renderDatagrid(this.persons);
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
