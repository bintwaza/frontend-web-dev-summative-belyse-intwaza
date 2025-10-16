import { appState } from './state.js';

export function getFilteredRecords() {
    let results = [...appState.records];
    
    if (appState.searchPattern) {
        results = results.filter(rec => {
            const searchText = `${rec.description} ${rec.category} ${rec.amount} ${rec.date}`;
            return appState.searchPattern.test(searchText);
        });
    }
    
    results.sort((a, b) => {
        const key = appState.sortKey;
        let valA = a[key];
        let valB = b[key];
        
        if (key === 'amount') {
            valA = parseFloat(valA);
            valB = parseFloat(valB);
        }
        
        if (key === 'date') {
            valA = new Date(valA);
            valB = new Date(valB);
        }
        
        if (valA < valB) return appState.sortAsc ? -1 : 1;
        if (valA > valB) return appState.sortAsc ? 1 : -1;
        return 0;
    });
    
    return results;
}

export function highlightMatches(text, pattern) {
    if (!pattern) return text;
    return text.replace(pattern, match => `<mark>${match}</mark>`);
}