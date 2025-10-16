export const rules = {
    description: /^\S(?:.*\S)?$/,
    amount: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
    date: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
    category: /^[A-Za-z]+(?:[ -][A-Za-z]+)*$/,
    duplicateWords: /\b(\w+)\s+\1\b/i,
    hasCents: /\.\d{2}\b/,
    beverage: /(coffee|tea|juice|soda|ikawa)/i
};

export function checkField(field, value) {
    const pattern = rules[field];
    return pattern ? pattern.test(value) : true;
}


export function validateRecord(rec) {
    if (!rec.id || typeof rec.id !== 'string') return false;
    if (!rec.description || !checkField('description', rec.description)) return false;
    if (rec.amount === undefined || !checkField('amount', String(rec.amount))) return false;
    if (!rec.category || !checkField('category', rec.category)) return false;
    if (!rec.date || !checkField('date', rec.date)) return false;
    return true;
}

export function compilePattern(input, flags = 'gi') {
    try {
        return input ? new RegExp(input, flags) : null;
    } catch (err) {
        return null;
    }
}