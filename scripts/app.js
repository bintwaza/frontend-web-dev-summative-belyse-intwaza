import { appState } from './state.js';
import { views } from './ui.js';
import { checkField, validateRecord, compilePattern, rules } from './validators.js';

const actions = {
    switchView(viewId) {
        document.querySelectorAll('.view-container-section').forEach(el => {
            el.classList.remove('is-visible-view');
        });
        document.querySelectorAll('.nav-trigger-btn').forEach(btn => {
            btn.classList.remove('is-active-nav');
        });
        
        document.getElementById(`view-${viewId}`).classList.add('is-visible-view');
        document.querySelector(`[data-view="${viewId}"]`).classList.add('is-active-nav');
        
        appState.currentView = viewId;
        
        if (viewId === 'dashboard') {
            views.renderDashboard();
        } else if (viewId === 'transactions') {
            views.renderTable();
        } else if (viewId === 'settings') {
            views.renderCategories();
            views.loadSettingsForm();
        }
    },
    
    handleFormSubmit(e) {
        e.preventDefault();
        
        const desc = document.getElementById('descriptionInput').value.trim();
        const amt = document.getElementById('amountInput').value.trim();
        const cat = document.getElementById('categorySelect').value;
        const dte = document.getElementById('dateInput').value.trim();
        
        let valid = true;

        if (!checkField('description', desc)) {
            this.showFieldError('description', true);
            valid = false;
        } else {
            this.showFieldError('description', false);
        }
        
        if (!checkField('amount', amt)) {
            this.showFieldError('amount', true);
            valid = false;
        } else {
            this.showFieldError('amount', false);
        }
        
        if (!cat) {
            this.showFieldError('category', true);
            valid = false;
        } else {
            this.showFieldError('category', false);
        }
        
        if (!checkField('date', dte)) {
            this.showFieldError('date', true);
            valid = false;
        } else {
            this.showFieldError('date', false);
        }

        if (rules.duplicateWords.test(desc)) {
            views.showStatus('Warning: Duplicate words detected in description', 'warning');
        }
        
        if (!valid) {
            views.showStatus('Please fix form errors', 'error');
            return;
        }
        
        const data = {
            description: desc,
            amount: parseFloat(amt),
            category: cat,
            date: dte
        };
        
        if (appState.editingId) {
            appState.updateRecord(appState.editingId, data);
            views.showStatus('Transaction updated!', 'success');
        } else {
            appState.addRecord(data);
            views.showStatus('Transaction added!', 'success');
        }
        
        views.clearForm();
        views.renderTable();
        views.renderDashboard();
    },
    
    showFieldError(field, show) {
        const input = document.getElementById(`${field}Input`) || document.getElementById(`${field}Select`);
        const error = document.getElementById(`${field}Error`);
        
        if (show) {
            input.classList.add('has-error');
            error.classList.add('is-shown');
        } else {
            input.classList.remove('has-error');
            error.classList.remove('is-shown');
        }
    },
    
    handleSearch() {
        const query = document.getElementById('regexQueryInput').value;
        const caseInsensitive = document.getElementById('caseInsensitiveToggle').checked;
        const flags = caseInsensitive ? 'gi' : 'g';
        
        const pattern = compilePattern(query, flags);
        
        if (query && !pattern) {
            views.showStatus('Invalid regex pattern', 'error');
            return;
        }
        
        appState.searchPattern = pattern;
        views.renderTable();
    },
    
    exportData() {
        const payload = {
            transactions: appState.records,
            settings: appState.config,
            exportedAt: new Date().toISOString()
        };
        
        const json = JSON.stringify(payload, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `campuscash-export-${Date.now()}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
        views.showStatus('Data exported!', 'success');
    },
    
    importData(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const parsed = JSON.parse(evt.target.result);
                if (!parsed.transactions || !Array.isArray(parsed.transactions)) {
                    throw new Error('Invalid data structure: missing transactions array');
                }
                
                if (!parsed.transactions.every(validateRecord)) {
                    throw new Error('Invalid record(s): failed schema/regex checks');
                }
                
                appState.importRecords(parsed.transactions);
                
                if (parsed.settings) {
                    appState.updateConfig(parsed.settings);
                }
                
                views.renderTable();
                views.renderDashboard();
                views.renderCategories();
                views.showStatus('Data imported successfully!', 'success');
            } catch (err) {
                views.showStatus(`Import failed: ${err.message}`, 'error');
            }
        };
        reader.readAsText(file);
        e.target.value = '';
    },
    
    setupEventListeners() {
        document.querySelectorAll('.nav-trigger-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchView(e.target.dataset.view);
            });
        });
        
        document.getElementById('transactionFormMain').addEventListener('submit', (e) => {
            this.handleFormSubmit(e);
        });
        
        document.getElementById('cancelEditBtn').addEventListener('click', () => {
            views.clearForm();
        });
        
        document.querySelectorAll('.records-display-table th[data-sort]').forEach(th => {
            th.addEventListener('click', (e) => {
                const key = e.target.dataset.sort;
                if (appState.sortKey === key) {
                    appState.sortAsc = !appState.sortAsc;
                } else {
                    appState.sortKey = key;
                    appState.sortAsc = true;
                }
                views.renderTable();
            });
        });
        
        document.getElementById('regexQueryInput').addEventListener('input', () => {
            this.handleSearch();
        });
        
        document.getElementById('caseInsensitiveToggle').addEventListener('change', () => {
            this.handleSearch();
        });
        
        document.getElementById('clearSearchBtn').addEventListener('click', () => {
            document.getElementById('regexQueryInput').value = '';
            appState.searchPattern = null;
            views.renderTable();
        });
        
        document.getElementById('budgetCapInput').addEventListener('change', (e) => {
            const cap = parseFloat(e.target.value) || 0;
            appState.updateConfig({ budgetCap: cap });
            views.updateBudget();
        });
        
        document.getElementById('addCategoryBtn').addEventListener('click', () => {
            const input = document.getElementById('newCategoryInput');
            const newCat = input.value.trim();
            
            if (newCat && checkField('category', newCat)) {
                const cats = appState.config.categories || [];
                if (!cats.includes(newCat)) {
                    cats.push(newCat);
                    appState.updateConfig({ categories: cats });
                    views.renderCategories();
                    input.value = '';
                    views.showStatus('Category added!', 'success');
                } else {
                    views.showStatus('Category already exists', 'warning');
                }
            } else {
                views.showStatus('Invalid category name', 'error');
            }
        });
        
        document.getElementById('usdRateInput').addEventListener('change', (e) => {
            appState.updateConfig({ usdRate: parseFloat(e.target.value) });
            views.renderTable(); 
        });
        
        document.getElementById('eurRateInput').addEventListener('change', (e) => {
            appState.updateConfig({ eurRate: parseFloat(e.target.value) });
            views.renderTable(); 
        });
        
        document.getElementById('exportJsonBtn').addEventListener('click', () => {
            this.exportData();
        });
        
        document.getElementById('importJsonInput').addEventListener('change', (e) => {
            this.importData(e);
        });
        
        document.getElementById('clearAllDataBtn').addEventListener('click', () => {
            if (confirm('Clear all transactions? This cannot be undone.')) {
                appState.importRecords([]);
                views.renderTable();
                views.renderDashboard();
                views.showStatus('All data cleared', 'success');
            }
        });
    }
};

appState.init();
actions.setupEventListeners();
views.renderDashboard();
views.renderCategories();