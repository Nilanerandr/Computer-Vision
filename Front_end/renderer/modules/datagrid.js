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
        this.selectAllCheckbox.addEventListener('change', (e) => this.handleSelectAll(e));
        this.tableBody.addEventListener('click', (e) => this.handleRowClick(e));
        this.searchInput.addEventListener('input', (e) => this.handleSearch(e));
        this.renderDatagrid();
    }

    renderDatagrid(filteredPersons = this.persons) {
        this.tableBody.innerHTML = '';
        filteredPersons.forEach(person => {
            const row = document.createElement('div');
            row.className = 'table-row';
            row.dataset.id = person.id;
            row.innerHTML = `
                <div class="cell"><input type="checkbox"></div>
                <div class="cell photo">
                    <img src="${person.photo}" alt="${person.name}" 
                         onerror="this.src='https://via.placeholder.com/44?text=U'">
                </div>
                <div class="cell name">${person.name}</div>
                <div class="cell city">${person.city}</div>
                <div class="cell role role-${person.role}">${person.role}</div>
                <div class="cell date">${person.date}</div>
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
        
        document.querySelector('.datagrid-header h2').textContent = 
            `Personnes Enregistrées (${filteredPersons.length})`;
    }

    handleSelectAll(e) {
        document.querySelectorAll('.table-body input[type="checkbox"]').forEach(cb => {
            cb.checked = e.target.checked;
        });
        this.updateBulkDelete();
    }

    handleRowClick(e) {
        if (e.target.closest('.btn-delete')) {
            const row = e.target.closest('.table-row');
            if (confirm('Supprimer cette personne ?')) {
                this.app.deletePerson(row.dataset.id);
            }
        }
    }

    handleSearch(e) {
        const query = e.target.value.toLowerCase();
        const filtered = this.persons.filter(person => 
            person.name.toLowerCase().includes(query) ||
            person.city.toLowerCase().includes(query) ||
            person.role.toLowerCase().includes(query)
        );
        this.renderDatagrid(filtered);
    }

    updateBulkDelete() {
        const count = document.querySelectorAll('.table-body input:checked').length;
        if (this.bulkDeleteBtn) {
            this.bulkDeleteBtn.textContent = count > 0 ? `Supprimer (${count})` : 'Supprimer sélection';
            this.bulkDeleteBtn.style.opacity = count > 0 ? '1' : '0.6';
        }
    }
}
