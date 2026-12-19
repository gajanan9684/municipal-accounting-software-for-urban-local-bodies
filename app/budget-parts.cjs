const BUDGET_PARTS = ['Revenue receipt', 'Revenue expenditure', 'Capital receipt', 'Capital expenditure'];

function expenditureBudget(budget) {
  // Before budget parts were recorded the application only supported spending allocations.
  return !budget.budgetType || budget.budgetType.endsWith('expenditure');
}

function acceptsObject(part, category) {
  if (part === 'Revenue receipt') return category === 'Revenue receipts';
  if (part === 'Revenue expenditure') return category === 'Revenue expenses';
  return BUDGET_PARTS.includes(part);
}

module.exports = { BUDGET_PARTS, expenditureBudget, acceptsObject };
