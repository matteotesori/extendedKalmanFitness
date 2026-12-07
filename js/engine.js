// Swappable math core: trivial adder for M2, 4-state EKF in M4.

export const engine = {
  defaultState() {
    return {
      value: 0,
      updatedAt: new Date().toISOString()
    };
  },

  reduce(state, action) {
    const current = Number(state?.value) || 0;
    if (action.type === 'ADD') {
      const nextVal = Number((current + action.delta).toFixed(6));
      return { value: nextVal, updatedAt: new Date().toISOString() };
    }
    if (action.type === 'RESET') {
      return this.defaultState();
    }
    return state;
  },

  compute(state) {
    return {
      value: Number(state?.value) || 0,
      updatedAt: state?.updatedAt || null
    };
  }
};