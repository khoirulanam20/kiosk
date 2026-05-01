import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const pages = path.join(root, 'src', 'pages');

const patientHeader = `import { useState } from 'react';
import {
  AlertCircle,
  Bell,
  Calendar,
  ChevronDown,
  Clock,
  PlusCircle,
  RefreshCw,
  Server,
  Shield,
  User,
} from 'lucide-react';
import { SESSION_LABELS, SESSION_OPTIONS } from '../data/initialState.js';
import { genId } from '../utils/id.js';
import { today } from '../utils/date.js';
import StatusBadge from '../components/common/StatusBadge.jsx';
import QrDisplay from '../components/patient/QrDisplay.jsx';
import { useHemodialisaData } from '../context/HemodialisaDataContext.jsx';

`;

const adminHeader = `import { useState } from 'react';
import {
  Activity,
  Bell,
  CheckCircle,
  ChevronRight,
  Clock,
  ListChecks,
  Monitor,
  PlusCircle,
  RefreshCw,
  Settings,
  Stethoscope,
  TrendingUp,
  UserX,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { SESSION_LABELS } from '../data/initialState.js';
import { genId } from '../utils/id.js';
import { today } from '../utils/date.js';
import StatusBadge from '../components/common/StatusBadge.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import MachineCard from '../components/admin/MachineCard.jsx';
import { useHemodialisaData } from '../context/HemodialisaDataContext.jsx';

`;

const kioskHeader = `import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Activity,
  AlertCircle,
  Camera,
  CheckCircle,
  CheckCircle2,
  Hospital,
  Keyboard,
  LogIn,
  Monitor,
  RefreshCw,
  ScanLine,
  VideoOff,
} from 'lucide-react';
import { useHemodialisaData } from '../context/HemodialisaDataContext.jsx';

const KIOSK_READER_ID = 'kiosk-qr-reader';

`;

const monitorHeader = `import { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle,
  Hospital,
  Monitor,
  RefreshCw,
  Tv,
  User,
} from 'lucide-react';
import { useHemodialisaData } from '../context/HemodialisaDataContext.jsx';

`;

function wrapPatient(body) {
  return body.replace(
    /^function PatientView\(\{ machines, bookings, setBookings, showToast \}\) \{/,
    `export default function PatientPage() {
  const { machines, bookings, setBookings, showToast } = useHemodialisaData();`
  );
}

function wrapAdmin(body) {
  return body.replace(
    /^function AdminView\(\{ machines, setMachines, bookings, setBookings, stats, waitingList, setWaitingList, showToast \}\) \{/,
    `export default function AdminPage() {
  const { machines, setMachines, bookings, setBookings, stats, waitingList, setWaitingList, showToast } =
    useHemodialisaData();`
  );
}

function wrapKiosk(body) {
  return body.replace(
    /^function KioskView\(\{ bookings, setBookings, machines, setMachines, showToast \}\) \{/,
    `export default function KioskPage() {
  const { bookings, setBookings, machines, setMachines, showToast } = useHemodialisaData();`
  );
}

function wrapMonitor(body) {
  return (
    monitorHeader +
    body.replace(
      /^function MachineStatusMonitorView\(\{ machines \}\) \{/,
      `export default function MonitorPage() {
  const { machines } = useHemodialisaData();`
    )
  );
}

fs.writeFileSync(
  path.join(pages, 'PatientPage.jsx'),
  patientHeader + wrapPatient(fs.readFileSync(path.join(pages, '.extract-Patient.txt'), 'utf8'))
);
fs.writeFileSync(
  path.join(pages, 'AdminPage.jsx'),
  adminHeader + wrapAdmin(fs.readFileSync(path.join(pages, '.extract-Admin.txt'), 'utf8'))
);
fs.writeFileSync(
  path.join(pages, 'KioskPage.jsx'),
  kioskHeader + wrapKiosk(fs.readFileSync(path.join(pages, '.extract-Kiosk.txt'), 'utf8'))
);
fs.writeFileSync(
  path.join(pages, 'MonitorPage.jsx'),
  wrapMonitor(fs.readFileSync(path.join(pages, '.extract-Monitor.txt'), 'utf8'))
);

console.log('assembled PatientPage, AdminPage, KioskPage, MonitorPage');
