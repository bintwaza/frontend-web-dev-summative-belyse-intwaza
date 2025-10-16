import { ledgerStore, configStore } from './storage.js';

export const appState = {
    records: [],
    config: {},
    currentView: 'dashboard',
    sortKey: 'date',
    sortAsc: false,
    searchPattern: null,
    editingId: null,
    
    init() {
        this.records = ledgerStore.load();
        this.config = configStore.load();
    },
    
    addRecord(data) {
        const now = new Date().toISOString();
        const newRec = {
            id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            ...data,
            createdAt: now,
            updatedAt: now
        };
        this.records.push(newRec);
        ledgerStore.save(this.records);
        return newRec;
    },
    
    updateRecord(id, updates) {
        const idx = this.records.findIndex(r => r.id === id);
        if (idx !== -1) {
            this.records[idx] = {
                ...this.records[idx],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            ledgerStore.save(this.records);
            return true;
        }
        return false;
    },
    
    deleteRecord(id) {
        this.records = this.records.filter(r => r.id !== id);
        ledgerStore.save(this.records);
    },
    
    updateConfig(partial) {
        this.config = { ...this.config, ...partial };
        configStore.save(this.config);
    },
    
    importRecords(newRecords) {
        this.records = newRecords;
        ledgerStore.save(this.records);
    }
};