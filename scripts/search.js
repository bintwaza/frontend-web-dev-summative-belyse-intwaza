import { appState } from './state.js';

export function getFilteredRecords() {
    let results = [...appState.records];
    
    if (appState.searchPattern) {
        const re = appState.searchPattern;
        results = results.filter(rec => {
            re.lastIndex = 0;
            
            const searchText = `${rec.description} ${rec.category} ${rec.amount} ${rec.date}`;
            return re.test(searchText);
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
    
    pattern.lastIndex = 0;
    
    return text.replace(pattern, match => `<mark>${match}</mark>`);
}