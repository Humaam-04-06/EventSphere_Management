import { useCallback, useReducer } from 'react';

/**
 * Mirrors server/config/stateMachines.js EXHIBITOR_TRANSITIONS so UI controls
 * never offer invalid state jumps (such as rejected -> approved without reopening).
 */
export const EXHIBITOR_UI_TRANSITIONS = Object.freeze({
  pending: Object.freeze(['approved', 'flagged', 'rejected']),
  flagged: Object.freeze(['approved', 'rejected', 'pending']),
  approved: Object.freeze(['flagged', 'rejected']),
  rejected: Object.freeze(['pending']),
});

export const canExhibitorTransitionTo = (currentStatus, nextStatus) => {
  const allowed = EXHIBITOR_UI_TRANSITIONS[currentStatus] || EXHIBITOR_UI_TRANSITIONS.pending;
  return allowed.includes(nextStatus);
};

/**
 * Shared Finite State Machine for modals performing async submission -> confirmation.
 * Eliminates conflicting open/loading/success/error boolean combinations.
 *
 * States: 'closed' | 'editing' | 'submitting' | 'succeeded'
 */
export const REQUEST_MODAL_INITIAL = Object.freeze({
  status: 'closed',
  target: null,
  error: '',
  meta: null,
});

export const requestModalReducer = (state, action) => {
  switch (action.type) {
    case 'OPEN':
      return {
        status: 'editing',
        target: action.target ?? null,
        error: '',
        meta: null,
      };
    case 'SUBMIT':
      if (state.status !== 'editing') return state;
      return {
        ...state,
        status: 'submitting',
        error: '',
      };
    case 'SUCCEED':
      if (state.status !== 'submitting' && state.status !== 'editing') return state;
      return {
        ...state,
        status: 'succeeded',
        error: '',
        meta: action.meta ?? null,
      };
    case 'FAIL':
      if (state.status !== 'submitting' && state.status !== 'editing') return state;
      return {
        ...state,
        status: 'editing',
        error: action.error || 'Action failed. Please try again.',
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.error || '',
      };
    case 'CLOSE':
      return REQUEST_MODAL_INITIAL;
    default:
      return state;
  }
};

export const useRequestModalMachine = () => {
  const [state, dispatch] = useReducer(requestModalReducer, REQUEST_MODAL_INITIAL);
  const open = useCallback((target) => dispatch({ type: 'OPEN', target }), []);
  const submit = useCallback(() => dispatch({ type: 'SUBMIT' }), []);
  const succeed = useCallback((meta = null) => dispatch({ type: 'SUCCEED', meta }), []);
  const fail = useCallback((error) => dispatch({ type: 'FAIL', error }), []);
  const setError = useCallback((error) => dispatch({ type: 'SET_ERROR', error }), []);
  const close = useCallback(() => dispatch({ type: 'CLOSE' }), []);

  return { state, open, submit, succeed, fail, setError, close };
};

/**
 * Turnstile Gate Simulator FSM (PassportsPage).
 * States: 'idle' | 'verifying' | 'authorized' | 'anti_passback_blocked'
 */
export const TURNSTILE_GATE_INITIAL = Object.freeze({
  status: 'idle',
});

export const turnstileGateReducer = (state, action) => {
  switch (action.type) {
    case 'START_VERIFY':
      return { status: 'verifying' };
    case 'GRANT_ACCESS':
      return { status: 'authorized' };
    case 'TRIGGER_PASSBACK_LOCK':
      return { status: 'anti_passback_blocked' };
    case 'RESET':
      return TURNSTILE_GATE_INITIAL;
    default:
      return state;
  }
};

/**
 * 4-Stage Security Handshake Pipeline FSM (SecurityPage).
 * Phases: 'idle' | 'nfc_tap' | 'crypto_challenge' | 'mutex_check' | 'turnstile_actuate'
 */
export const PIPELINE_PHASE_ORDER = Object.freeze([
  'idle',
  'nfc_tap',
  'crypto_challenge',
  'mutex_check',
  'turnstile_actuate',
]);

export const PIPELINE_INITIAL = Object.freeze({
  phase: 'idle',
  stepIndex: 0,
  latencies: { stage1: 0, stage2: 0, stage3: 0, stage4: 0, total: 0 },
});

export const pipelineReducer = (state, action) => {
  switch (action.type) {
    case 'START':
      if (state.phase !== 'idle') return state;
      return {
        phase: PIPELINE_PHASE_ORDER[1],
        stepIndex: 1,
        latencies: action.latencies,
      };
    case 'ADVANCE': {
      const nextIdx = state.stepIndex + 1;
      if (nextIdx >= PIPELINE_PHASE_ORDER.length) {
        return {
          ...state,
          phase: 'idle',
          stepIndex: 0,
        };
      }
      return {
        ...state,
        phase: PIPELINE_PHASE_ORDER[nextIdx],
        stepIndex: nextIdx,
      };
    }
    case 'RESET':
      return PIPELINE_INITIAL;
    default:
      return state;
  }
};

/**
 * Generic Form Submission FSM ('idle' | 'submitting' | 'succeeded').
 * Guarantees mutually exclusive submission, error, and success states.
 */
export const SUBMISSION_INITIAL = Object.freeze({
  status: 'idle',
  error: '',
});

export const submissionReducer = (state, action) => {
  switch (action.type) {
    case 'SUBMIT':
      if (state.status === 'submitting' || state.status === 'succeeded') return state;
      return { status: 'submitting', error: '' };
    case 'SUCCEED':
      return { status: 'succeeded', error: '' };
    case 'FAIL':
      return { status: 'idle', error: action.error || 'Operation failed.' };
    case 'SET_ERROR':
      return { status: 'idle', error: action.error || '' };
    case 'RESET':
      return SUBMISSION_INITIAL;
    default:
      return state;
  }
};
