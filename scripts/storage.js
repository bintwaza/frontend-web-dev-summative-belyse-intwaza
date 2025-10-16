const LEDGER_KEY = 'campuscash:ledger';
const CONFIG_KEY = 'campuscash:config';

export const ledgerStore = {
    load: () => {
        const raw = localStorage.getItem(LEDGER_KEY);
        return raw ? JSON.parse(raw) : [];
    },
    
    save: (records) => {
        localStorage.setItem(LEDGER_KEY, JSON.stringify(records));
    },
    
    clear: () => {
        localStorage.removeItem(LEDGER_KEY);
    }
};

export const configStore = {
    load: () => {
        const raw = localStorage.getItem(CONFIG_KEY);
        return raw ? JSON.parse(raw) : {
            categories: ['Moto', 'Textbooks', 'Cafeteria', 'Entertainment', 'Tuition', 'Other'],
            budgetCap: 50000,
            usdRate: 1300,
            eurRate: 1420
        };
    },
    
    save: (config) => {
        localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    }
};