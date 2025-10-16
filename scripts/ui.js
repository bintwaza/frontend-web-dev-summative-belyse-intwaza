import { appState } from './state.js';
import { checkField, rules } from './validators.js';
import { getFilteredRecords, highlightMatches } from './search.js';

function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
}

function inLast7Days(isoDate) {
    const today = startOfDay(new Date());
    const cutoff = new Date(today);
    cutoff.setDate(today.getDate() - 6);
    const d = startOfDay(new Date(isoDate));
    return d >= cutoff && d <= today;
}

function last7Buckets(records) {
    const today = startOfDay(new Date());
    const buckets = Array.from({length: 7}, (_, i) => ({ 
        day: i, 
        sum: 0,
        date: new Date(today - i * 86400000)
    }));
    
    records.forEach(r => {
        const d = startOfDay(new Date(r.date));
        const diff = Math.round((today - d) / 86400000);
        if (diff >= 0 && diff < 7) {
            buckets[diff].sum += Number(r.amount || 0);
        }
    });

    return buckets.reverse();
}

export const views = {
    showStatus(msg, type = 'success') {
        const el = document.getElementById('globalStatusAnnouncer');
        el.textContent = msg;
        el.className = `status-announcer is-visible type-${type}`;
        setTimeout(() => el.className = 'status-announcer', 4000);
    },
    
    renderDashboard() {
        const grid = document.getElementById('statsMetricsGrid');
        const recs = appState.records;
        
        const totalCount = recs.length;
        const totalSpent = recs.reduce((sum, r) => sum + parseFloat(r.amount), 0);
        
        const catCounts = {};
        recs.forEach(r => {
            catCounts[r.category] = (catCounts[r.category] || 0) + 1;
        });
        const topCat = Object.keys(catCounts).reduce((max, cat) => 
            catCounts[cat] > (catCounts[max] || 0) ? cat : max, 'N/A');
        

        const last7Total = recs
            .filter(r => inLast7Days(r.date))
            .reduce((sum, r) => sum + Number(r.amount || 0), 0);
        
        const buckets = last7Buckets(recs);
        const maxBucket = Math.max(1, ...buckets.map(b => b.sum));
        
        const dayLabels = ['6d', '5d', '4d', '3d', '2d', '1d', 'Today'];
        const trendBars = buckets.map((b, i) => {
            const height = Math.round((b.sum / maxBucket) * 100);
            return `<div class="trend-bar" style="height:${height}%;" title="${dayLabels[i]}: ${b.sum.toFixed(0)} RWF" aria-label="${dayLabels[i]}: ${b.sum.toFixed(0)} RWF"></div>`;
        }).join('');
        
        grid.innerHTML = `
            <div class="stat-tile">
                <div class="stat-label">Total Transactions</div>
                <div class="stat-value">${totalCount}</div>
            </div>
            <div class="stat-tile">
                <div class="stat-label">Total Spent</div>
                <div class="stat-value">${totalSpent.toFixed(0)} RWF</div>
            </div>
            <div class="stat-tile">
                <div class="stat-label">Top Category</div>
                <div class="stat-value" style="font-size: 1.3rem;">${topCat}</div>
            </div>
            <div class="stat-tile">
                <div class="stat-label">Last 7 Days</div>
                <div class="stat-value">${last7Total.toFixed(0)} RWF</div>
                <div class="trend-chart" style="display:flex;gap:4px;align-items:flex-end;height:50px;margin-top:0.5rem;">
                    ${trendBars}
                </div>
            </div>
        `;
        
        this.updateBudget();
    },
    
    updateBudget() {
        const cap = appState.config.budgetCap || 0;
        const spent = appState.records.reduce((sum, r) => sum + parseFloat(r.amount), 0);
        const remain = cap - spent;
        const statusEl = document.getElementById('budgetStatusLive');
        
        document.getElementById('budgetCapInput').value = cap;
        
        if (cap === 0) {
            statusEl.textContent = 'No budget cap set.';
            statusEl.style.color = 'var(--clr-text-muted)';
        } else if (remain >= 0) {
            statusEl.textContent = `✓ Within budget! ${remain.toFixed(0)} RWF remaining.`;
            statusEl.style.color = 'var(--clr-accent)';
            statusEl.setAttribute('aria-live', 'polite');
        } else {
            statusEl.textContent = `⚠ Over budget by ${Math.abs(remain).toFixed(0)} RWF!`;
            statusEl.style.color = 'var(--clr-danger)';
            statusEl.setAttribute('aria-live', 'assertive');
        }
    },
    
    renderTable() {
        const tbody = document.getElementById('recordsTableBody');
        const mobileDiv = document.getElementById('transactionCardsMobile');
        const filtered = getFilteredRecords();
        
        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--clr-text-muted);">No transactions found</td></tr>';
            mobileDiv.innerHTML = '<p style="text-align:center;color:var(--clr-text-muted);">No transactions found</p>';
            return;
        }
        
        const toUSD = (rwf) => (rwf / (appState.config.usdRate || 1300)).toFixed(2);
        const toEUR = (rwf) => (rwf / (appState.config.eurRate || 1420)).toFixed(2);
        
        tbody.innerHTML = filtered.map(rec => `
            <tr data-id="${rec.id}">
                <td data-field="date">${highlightMatches(rec.date, appState.searchPattern)}</td>
                <td data-field="description">${highlightMatches(rec.description, appState.searchPattern)}</td>
                <td data-field="amount">
                    ${highlightMatches(rec.amount.toString(), appState.searchPattern)} RWF
                    <div style="font-size:0.8rem;color:var(--clr-text-muted);margin-top:2px;">
                        ≈ ${toUSD(rec.amount)} · €${toEUR(rec.amount)}
                    </div>
                </td>
                <td data-field="category">${highlightMatches(rec.category, appState.searchPattern)}</td>
                <td>
                    <div class="action-cell">
                        <button class="icon-btn edit-inline-btn" data-id="${rec.id}" aria-label="Edit inline">✏️</button>
                        <button class="icon-btn delete-btn" data-id="${rec.id}" aria-label="Delete">🗑️</button>
                    </div>
                </td>
            </tr>
        `).join('');
        
        mobileDiv.innerHTML = filtered.map(rec => `
            <div class="transaction-card-mobile" data-id="${rec.id}">
                <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:0.5rem;">
                    <strong style="color:var(--clr-accent);">${highlightMatches(rec.description, appState.searchPattern)}</strong>
                    <span style="font-size:1.25rem;font-weight:700;">${highlightMatches(rec.amount.toString(), appState.searchPattern)} RWF</span>
                </div>
                <div style="color:var(--clr-text-muted);font-size:0.9rem;margin-bottom:0.5rem;">
                    ${highlightMatches(rec.category, appState.searchPattern)} • ${highlightMatches(rec.date, appState.searchPattern)}
                    <br>≈ ${toUSD(rec.amount)} · €${toEUR(rec.amount)}
                </div>
                <div class="action-cell">
                    <button class="icon-btn edit-inline-btn" data-id="${rec.id}">✏️ Edit</button>
                    <button class="icon-btn delete-btn" data-id="${rec.id}">🗑️ Delete</button>
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.edit-inline-btn').forEach(btn => {
            btn.addEventListener('click', () => this.inlineEdit(btn.dataset.id, btn));
        });
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => this.deleteRecord(btn.dataset.id));
        });
    },
    
    inlineEdit(id, btnEl) {
        const row = btnEl.closest('tr');
        if (!row) return; 
        
        const cells = [...row.querySelectorAll('td[data-field]')];
        
        if (btnEl.dataset.mode !== 'editing') {
            cells.forEach(td => {
                const field = td.dataset.field;
                let val = td.textContent.trim();
                if (field === 'amount') val = val.replace(' RWF', '').split('\n')[0].trim();
                td.innerHTML = `<input class="field-input inline-input" style="width:100%;padding:0.4rem;" value="${val}" data-field="${field}">`;
            });
            btnEl.textContent = '💾';
            btnEl.dataset.mode = 'editing';
            btnEl.setAttribute('aria-label', 'Save inline edit');
            
            cells[0].querySelector('input').focus();
        } else {
            const updates = {};
            let isValid = true;
            
            cells.forEach(td => {
                const field = td.dataset.field;
                let val = td.querySelector('input').value.trim();
                
                if (field === 'amount') {
                    if (!checkField('amount', val)) {
                        isValid = false;
                        td.querySelector('input').classList.add('has-error');
                    } else {
                        val = parseFloat(val);
                    }
                } else if (!checkField(field, val)) {
                    isValid = false;
                    td.querySelector('input').classList.add('has-error');
                }
                
                updates[field] = val;
            });
            
            if (!isValid) {
                this.showStatus('Fix inline edit errors (red borders)', 'error');
                return;
            }
            
            if (rules.duplicateWords.test(updates.description)) {
                this.showStatus('Warning: Duplicate words in description', 'warning');
            }
            
            appState.updateRecord(id, updates);
            this.renderTable();
            this.renderDashboard(); 
            this.showStatus('Transaction updated!', 'success');
        }
    },
    
    deleteRecord(id) {
        if (confirm('Delete this transaction?')) {
            appState.deleteRecord(id);
            this.renderTable();
            this.renderDashboard(); 
            this.showStatus('Transaction deleted', 'success');
        }
    },
    
    renderCategories() {
        const container = document.getElementById('categoriesListContainer');
        const cats = appState.config.categories || [];
        
        container.innerHTML = cats.map(cat => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:0.5rem;background:var(--clr-bg-elevated);border-radius:var(--radius-normal);margin-bottom:0.5rem;">
                <span>${cat}</span>
                <button class="icon-btn remove-cat-btn" data-cat="${cat}" aria-label="Remove ${cat}">❌</button>
            </div>
        `).join('');
        
        const select = document.getElementById('categorySelect');
        select.innerHTML = '<option value="">Select category...</option>' +
            cats.map(cat => `<option value="${cat}">${cat}</option>`).join('');
            
        document.querySelectorAll('.remove-cat-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (confirm(`Remove category "${btn.dataset.cat}"?`)) {
                    const newCats = appState.config.categories.filter(c => c !== btn.dataset.cat);
                    appState.updateConfig({ categories: newCats });
                    this.renderCategories();
                    this.showStatus('Category removed', 'success');
                }
            });
        });
    },
    
    loadSettingsForm() {
        document.getElementById('usdRateInput').value = appState.config.usdRate || 1300;
        document.getElementById('eurRateInput').value = appState.config.eurRate || 1420;
    },
    
    populateForm(id) {
        const rec = appState.records.find(r => r.id === id);
        if (!rec) return;
        
        appState.editingId = id;
        document.getElementById('editingRecordId').value = id;
        document.getElementById('descriptionInput').value = rec.description;
        document.getElementById('amountInput').value = rec.amount;
        document.getElementById('categorySelect').value = rec.category;
        document.getElementById('dateInput').value = rec.date;
        document.getElementById('cancelEditBtn').style.display = 'inline-block';
        document.querySelector('#view-add .panel-heading').textContent = 'Edit Transaction';
    },
    
    clearForm() {
        appState.editingId = null;
        document.getElementById('transactionFormMain').reset();
        document.getElementById('editingRecordId').value = '';
        document.getElementById('cancelEditBtn').style.display = 'none';
        document.querySelector('#view-add .panel-heading').textContent = 'Add Transaction';
        
        document.querySelectorAll('.error-hint').forEach(el => el.classList.remove('is-shown'));
        document.querySelectorAll('.field-input, .field-select').forEach(el => el.classList.remove('has-error'));
    }
};