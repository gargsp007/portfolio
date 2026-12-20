import { SAMPLE_MODE } from './config';

// NOTE: Sample development data only. No real patient, clinical, or production
// permission data is stored here. Replace with verified role-permission rules
// and set `verified: true` once confirmed.

const basePermissions = {
  verified: false,
  isSample: false,
  placeholderNotice:
    'Illustrative role-permission overview; exact production rules are withheld.',
  sampleNotice: 'Sample permissions, replace with the real matrix',
  enforcementCaption:
    'Role-based access control across six hospital roles (detailed middleware rules withheld).',
  actions: ['view', 'create', 'edit', 'delete'],
  roles: [
    'Super Admin',
    'Hospital Admin',
    'Doctor',
    'Receptionist',
    'Nurse',
    'Patient',
  ],
  matrix: {
    'Super Admin': [
      { module: 'Authentication & RBAC', view: true, create: true, edit: true, delete: true },
      { module: 'Patients', view: true, create: true, edit: true, delete: true },
      { module: 'Doctors', view: true, create: true, edit: true, delete: true },
      { module: 'Appointments', view: true, create: true, edit: true, delete: true },
      { module: 'Prescriptions & History', view: true, create: false, edit: false, delete: false },
      { module: 'Billing & Invoices', view: true, create: true, edit: true, delete: false },
    ],
    'Hospital Admin': [
      { module: 'Authentication & RBAC', view: true, create: true, edit: true, delete: false },
      { module: 'Patients', view: true, create: true, edit: true, delete: false },
      { module: 'Doctors', view: true, create: true, edit: true, delete: false },
      { module: 'Appointments', view: true, create: true, edit: true, delete: true },
      { module: 'Prescriptions & History', view: true, create: false, edit: false, delete: false },
      { module: 'Billing & Invoices', view: true, create: true, edit: true, delete: false },
    ],
    Doctor: [
      { module: 'Authentication & RBAC', view: false, create: false, edit: false, delete: false },
      { module: 'Patients', view: true, create: false, edit: true, delete: false },
      { module: 'Doctors', view: true, create: false, edit: true, delete: false },
      { module: 'Appointments', view: true, create: false, edit: true, delete: false },
      { module: 'Prescriptions & History', view: true, create: true, edit: true, delete: false },
      { module: 'Billing & Invoices', view: true, create: false, edit: false, delete: false },
    ],
    Receptionist: [
      { module: 'Authentication & RBAC', view: false, create: false, edit: false, delete: false },
      { module: 'Patients', view: true, create: true, edit: true, delete: false },
      { module: 'Doctors', view: true, create: false, edit: false, delete: false },
      { module: 'Appointments', view: true, create: true, edit: true, delete: true },
      { module: 'Prescriptions & History', view: false, create: false, edit: false, delete: false },
      { module: 'Billing & Invoices', view: true, create: true, edit: true, delete: false },
    ],
    Nurse: [
      { module: 'Authentication & RBAC', view: false, create: false, edit: false, delete: false },
      { module: 'Patients', view: true, create: false, edit: true, delete: false },
      { module: 'Doctors', view: true, create: false, edit: false, delete: false },
      { module: 'Appointments', view: true, create: false, edit: false, delete: false },
      { module: 'Prescriptions & History', view: true, create: false, edit: false, delete: false },
      { module: 'Billing & Invoices', view: false, create: false, edit: false, delete: false },
    ],
    Patient: [
      { module: 'Authentication & RBAC', view: false, create: false, edit: false, delete: false },
      { module: 'Patients', view: true, create: false, edit: true, delete: false },
      { module: 'Doctors', view: true, create: false, edit: false, delete: false },
      { module: 'Appointments', view: true, create: true, edit: false, delete: false },
      { module: 'Prescriptions & History', view: true, create: false, edit: false, delete: false },
      { module: 'Billing & Invoices', view: true, create: false, edit: false, delete: false },
    ],
  },
};

const samplePermissions = {
  ...basePermissions,
  verified: true,
  isSample: true,
  enforcementCaption:
    'Every API route passes through an authorize(roles) middleware that checks the role in the verified token.',
  matrix: {
    'Super Admin': [
      { module: 'Patients', view: true, create: true, edit: true, delete: true },
      { module: 'Doctors', view: true, create: true, edit: true, delete: true },
      { module: 'Appointments', view: true, create: true, edit: true, delete: true },
      { module: 'Prescriptions', view: true, create: true, edit: true, delete: true },
      { module: 'Billing', view: true, create: true, edit: true, delete: true },
    ],
    'Hospital Admin': [
      { module: 'Patients', view: true, create: true, edit: true, delete: true },
      { module: 'Doctors', view: true, create: true, edit: true, delete: true },
      { module: 'Appointments', view: true, create: true, edit: true, delete: true },
      { module: 'Prescriptions', view: true, create: true, edit: true, delete: true },
      { module: 'Billing', view: true, create: true, edit: true, delete: false },
    ],
    Doctor: [
      { module: 'Patients', view: true, create: false, edit: false, delete: false },
      { module: 'Doctors', view: true, create: false, edit: false, delete: false },
      { module: 'Appointments', view: true, create: false, edit: true, delete: false },
      { module: 'Prescriptions', view: true, create: true, edit: true, delete: false },
      { module: 'Billing', view: false, create: false, edit: false, delete: false },
    ],
    Receptionist: [
      { module: 'Patients', view: true, create: true, edit: true, delete: false },
      { module: 'Doctors', view: true, create: false, edit: false, delete: false },
      { module: 'Appointments', view: true, create: true, edit: true, delete: false },
      { module: 'Prescriptions', view: false, create: false, edit: false, delete: false },
      { module: 'Billing', view: true, create: true, edit: false, delete: false },
    ],
    Nurse: [
      { module: 'Patients', view: true, create: false, edit: true, delete: false },
      { module: 'Doctors', view: true, create: false, edit: false, delete: false },
      { module: 'Appointments', view: true, create: false, edit: false, delete: false },
      { module: 'Prescriptions', view: true, create: false, edit: false, delete: false },
      { module: 'Billing', view: false, create: false, edit: false, delete: false },
    ],
    Patient: [
      { module: 'Patients', view: false, create: false, edit: false, delete: false },
      { module: 'Doctors', view: false, create: false, edit: false, delete: false },
      { module: 'Appointments (own)', view: true, create: true, edit: false, delete: false },
      { module: 'Prescriptions (own)', view: true, create: false, edit: false, delete: false },
      { module: 'Billing (own)', view: true, create: false, edit: false, delete: false },
    ],
  },
};

export const permissions = SAMPLE_MODE ? samplePermissions : basePermissions;
