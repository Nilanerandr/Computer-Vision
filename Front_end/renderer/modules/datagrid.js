// modules/datagrid.js
export class DatagridModule {
    constructor(persons, app) {
        this.persons = persons;
        this.app = app;
        this.tableBody = document.getElementById('table-body');
        this.bulkDeleteBtn = document.getElementById('bulk-delete');
        this.selectAllCheckbox = document.getElementById('select-all');
        this.searchInput = document.getElementById('search-input');
        this.init();
    }

    init() {
        // ✅ CORRECTION : Délégation d'événements pour checkboxes et boutons
        this.tableBody.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                this.updateBulkDelete();
            }
        });
        
        this.tableBody.addEventListener('click', (e) => this.handleRowClick(e));
        this.selectAllCheckbox.addEventListener('change', (e) => this.handleSelectAll(e));
        this.searchInput.addEventListener('input', (e) => this.handleSearch(e));
        
        // ✅ Bulk delete si bouton existe
        if (this.bulkDeleteBtn) {
            this.bulkDeleteBtn.addEventListener('click', () => this.handleBulkDelete());
        }
        
        this.renderDatagrid();
    }

    renderDatagrid(filteredPersons = this.persons) {
        this.tableBody.innerHTML = '';
        
        filteredPersons.forEach(person => {
            const row = document.createElement('div');
            row.className = 'table-row';
            row.dataset.id = person.id;
            row.innerHTML = `
                <div class="cell"><input type="checkbox" value="${person.id}"></div>
                <div class="cell photo">
                    <img src="${person.photo}" alt="${person.name}" 
                         onerror="this.src='https://via.placeholder.com/44?text=U'">
                </div>
                <div class="cell name">${person.name}</div>
                <div class="cell city">${person.city || 'N/A'}</div>
                <div class="cell role role-${person.role}">${person.role}</div>
                <div class="cell date">${person.date || 'N/A'}</div>
                <div class="cell actions">
                    <button class="btn-action btn-edit" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            this.tableBody.appendChild(row);
        });
        
        // ✅ Mise à jour du compteur
        const header = document.querySelector('.datagrid-header h2');
        if (header) {
            header.textContent = `Personnes Enregistrées (${filteredPersons.length})`;
        }
    }

    handleSelectAll(e) {
        document.querySelectorAll('#table-body input[type="checkbox"]').forEach(cb => {
            cb.checked = e.target.checked;
        });
        this.updateBulkDelete();
    }

    handleRowClick(e) {
        const row = e.target.closest('.table-row');
        if (!row) return;

        // ✅ Suppression individuelle
        if (e.target.closest('.btn-delete')) {
            const personId = row.dataset.id;
            const personName = row.querySelector('.name').textContent;
            
            if (confirm(`Supprimer "${personName}" ?`)) {
                this.app.deletePerson(personId);
            }
        }
        
        // ✅ Checkbox click
        if (e.target.type === 'checkbox') {
            this.updateBulkDelete();
        }
    }

    handleSearch(e) {
        const query = e.target.value.toLowerCase();
        const filtered = this.persons.filter(person => 
            person.name.toLowerCase().includes(query) ||
            (person.city || '').toLowerCase().includes(query) ||
            person.role.toLowerCase().includes(query)
        );
        this.renderDatagrid(filtered);
    }

    handleBulkDelete() {
        const selected = document.querySelectorAll('#table-body input:checked');
        if (selected.length === 0) return;

        const names = Array.from(selected).map(cb => {
            const row = cb.closest('.table-row');
            return row.querySelector('.name').textContent;
        }).join(', ');

        if (confirm(`Supprimer ${selected.length} personne(s) ?\n${names}`)) {
            selected.forEach(cb => {
                this.app.deletePerson(cb.value);
            });
        }
    }

    updateBulkDelete() {
        const count = document.querySelectorAll('#table-body input:checked').length;
        if (this.bulkDeleteBtn) {
            this.bulkDeleteBtn.textContent = count > 0 ? `Supprimer (${count})` : 'Supprimer sélection';
            this.bulkDeleteBtn.style.opacity = count > 0 ? '1' : '0.6';
            this.bulkDeleteBtn.disabled = count === 0;
        }
    }
}
