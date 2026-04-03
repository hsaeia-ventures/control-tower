import { Feature } from '../models/feature.model';

/**
 * Default product functionalities pre-loaded on first run.
 * Open-ended: users can add new entries at any time from the UI.
 */
export const DEFAULT_FEATURES: readonly Feature[] = [
  { id: 'TD_WPE_0126', name: 'Crear o cambiar clave' },
  { id: 'TD_WPE_0121', name: 'Bloqueo y reposicion' },
  { id: 'TD_APP_0028', name: 'Habilitación de Tarjeta Digital Adicional por bloqueo' },
  { id: 'TD_WPE_0122', name: 'Constancia de saldo en cuentas y/o tarjetas (PDF)' },
  { id: 'TD_WPE_0123', name: 'Constancia de tarjetas bloqueadas' },
  { id: 'TD_WPE_0127', name: 'Mostrar Datos (cvv)' },
  { id: 'TD_WPE_0128', name: 'Estado de cuenta nuevo' },
  { id: 'TD_WPE_0130', name: 'Mis Tarjetas Fisica' },
  { id: 'TD_WPE_0131', name: 'Mis Tarjetas Digitales' },
  { id: 'TD_WPE_0129', name: 'Mis Movimientos (nuevo)' },
  { id: 'TD_WPE_0137', name: 'Tarjeta Adicional (Terceros embozado)' },
  { id: 'TD_WPE_0138', name: 'Tarjeta Titular Digital' },
  { id: 'TD_WPE_0139', name: 'Tarjeta Adicional Digital (Titular)' },
  { id: 'TD_WPE_0133', name: 'Pago deuda nacional' },
  { id: 'TD_WPE_0135', name: 'Pago deuda internacional' },
  { id: 'TD_WPE_0134', name: 'Pago nacional en cuotas' },
  { id: 'TD_WPE_0136', name: 'Pago tarjeta internacional en cuotas' },
  { id: 'TD_WPE_0140', name: 'Renovación tarjeta de crédito' },
  { id: 'MO_WP_125',   name: 'Estado de Cuenta por email' },
  { id: 'MO_WPE_0148', name: 'Notificación de Transacciones' },
  { id: 'MO_WPE_0153', name: 'Super cartola' },
  { id: 'MO_WPE_0151', name: 'Saldos' },
  { id: 'MO_WPE_0149', name: 'Home tarjeta credito' },
  { id: 'MO_WPE_0152', name: 'Solicitudes (menu)' },
  { id: 'MO_WPE_0146', name: 'Bloqueo temporal' },
  { id: 'MO_WPE_0147', name: 'Cambio fecha pago' },
  { id: 'MO_WPE_0150', name: 'Limitar cupo tarjeta adicional' },
  { id: 'MO_WPE_0142', name: 'Activación de Tarjeta' },
  { id: 'TD_WPE_0157', name: 'Bloqueo por inoperatividad' },
  { id: 'MO_WPE_0145', name: 'Solicitud Avance' },
] as const;

/** Quick lookup map: feature id → Feature */
export const DEFAULT_FEATURES_MAP: ReadonlyMap<string, Feature> = new Map(
  DEFAULT_FEATURES.map((f) => [f.id, f]),
);
