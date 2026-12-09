import React, { useState, useEffect } from 'react';
import { ScoutedPlayer } from '../types';
import { 
  Shield, Trash2, SwitchCamera, UserPlus, Users, Search, HelpCircle, 
  UserCheck, Download, Folder, FolderPlus, Calendar, Snowflake, Sun, 
  ChevronRight, ArrowLeft, Edit3, Plus, Layout, FileText, Check, Copy, Sparkles, X,
  Database, Upload, RefreshCw, Code, Zap, ExternalLink
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { ConfirmationModal } from './ConfirmationModal';
import { 
  dbFetchSetting, 
  dbSaveSetting, 
  isSupabaseConfigured, 
  getSQLInstructions,
  getCampogramas2027CompletoSQL,
  getCampogramaEnero2027SQL,
  getCampogramaFebrero2027SQL,
  getCampogramaMarzo2027SQL,
  getCampogramaAbril2027SQL,
  getCampogramaMayo2027SQL,
  getCampogramaDiciembreSQL,
  getCampogramaNoviembreSQL,
  getCampogramaOctubreSQL,
  getCampogramaSeptiembreSQL,
  getCampogramaAgostoSQL,
  getCampogramaSegundaRFEFGrupo1SeptiembreSQL,
  getCampogramaSegundaRFEFGrupo2SeptiembreSQL,
  getCampogramaInviernoSQL,
  getCampogramaVeranoSQL,
  getCampogramasMercadosCompletoSQL,
  getCampogramaSingleSQL,
  getSistemasYPosicionesSQL,
  generateLiveCampogramasSQL,
  dbFetchCampogramas,
  dbSaveCampograma,
  dbDeleteCampograma,
  dbBulkUpsertCampogramas
} from '../utils/supabaseClient';

interface TacticalBoardProps {
  players: ScoutedPlayer[];
  showNotification: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onUpdatePlayer?: (player: ScoutedPlayer) => void;
  onOpenPlayerReport?: (player: ScoutedPlayer) => void;
  onBack?: () => void;
}

export type CampogramaFolderId = 'mensuales' | 'invierno' | 'verano';
export type CampogramaSubFolderId = '1rfef' | '2rfef';

export interface CampogramaItem {
  id: string;
  folderId: CampogramaFolderId;
  subFolderId?: CampogramaSubFolderId;
  monthFolderId?: string;
  nombre: string;
  descripcion?: string;
  fechaModificacion: string;
  updatedAt?: number;
  formation: '4-4-2' | '4-3-3' | '4-2-3-1' | '3-5-2' | '5-4-1' | '4-1-4-1';
  monthlyView: boolean;
  assignments: { [positionId: string]: string | null };
  monthlyAssignments: { [positionId: string]: string[] };
  notes?: string;
}

interface AssignedPositions {
  [positionId: string]: string | null;
}

interface PitchPosition {
  id: string;
  label: string;
  category: 'Portero' | 'Defensa' | 'Centrocampista' | 'Delantero';
  x: number; // percentage width
  y: number; // percentage height
  allowedRoles: string[];
}

const FOLDERS = [
  {
    id: 'mensuales' as const,
    title: 'Campogramas Mensuales',
    shortTitle: 'Mensuales',
    subtitle: 'Seguimiento mensual de plantilla y demanda posicional',
    icon: Calendar,
    gradient: 'from-blue-600/20 via-indigo-600/10 to-slate-900',
    borderColor: 'border-blue-500/30 hover:border-blue-500/60',
    accentColor: 'text-blue-400',
    badgeBg: 'bg-blue-950/60 text-blue-300 border-blue-800/40',
    description: 'Campogramas posicionales actualizados mes a mes para evaluar el progreso y evolución de la cartera.',
  },
  {
    id: 'invierno' as const,
    title: 'Campograma Invierno',
    shortTitle: 'Invierno',
    subtitle: 'Planificación para el mercado de fichajes de invierno',
    icon: Snowflake,
    gradient: 'from-cyan-600/20 via-sky-600/10 to-slate-900',
    borderColor: 'border-cyan-500/30 hover:border-cyan-500/60',
    accentColor: 'text-cyan-400',
    badgeBg: 'bg-cyan-950/60 text-cyan-300 border-cyan-800/40',
    description: 'Alineaciones objetivo y refuerzos prioritarios para la ventana de traspasos invernal.',
  },
  {
    id: 'verano' as const,
    title: 'Campograma Verano',
    shortTitle: 'Verano',
    subtitle: 'Planificación para el mercado de fichajes de verano',
    icon: Sun,
    gradient: 'from-amber-600/20 via-orange-600/10 to-slate-900',
    borderColor: 'border-amber-500/30 hover:border-amber-500/60',
    accentColor: 'text-amber-400',
    badgeBg: 'bg-amber-950/60 text-amber-300 border-amber-800/40',
    description: 'Proyección de plantilla, altas, bajas y sustituciones de cara al mercado estival.',
  }
];

const LOGO_PRIMERA_RFEF = 'https://assets.football-logos.cc/logos/spain/1500x1500/primera-federacion--no-text.88bef19f.png';
const LOGO_SEGUNDA_RFEF = 'https://cdn.resfu.com/media/img/league_logos/segunda_rfef.png?size=120x&lossy=1';

const SUBFOLDERS_RFEF = [
  {
    id: '1rfef' as const,
    title: 'Campograma Primera RFEF',
    shortTitle: '1ª RFEF',
    subtitle: 'Seguimiento y campogramas posicionales de Primera RFEF',
    icon: Shield,
    logoImg: LOGO_PRIMERA_RFEF,
    gradient: 'from-blue-600/20 via-indigo-600/10 to-slate-900',
    borderColor: 'border-blue-500/30 hover:border-blue-500/60',
    accentColor: 'text-blue-400',
    badgeBg: 'bg-blue-950/60 text-blue-300 border-blue-800/40',
    description: 'Campogramas posicionales, cartera y demanda de plantilla para Primera RFEF.',
  },
  {
    id: '2rfef' as const,
    title: 'Campograma Segunda RFEF',
    shortTitle: '2ª RFEF',
    subtitle: 'Seguimiento y campogramas posicionales de Segunda RFEF',
    icon: Shield,
    logoImg: LOGO_SEGUNDA_RFEF,
    gradient: 'from-emerald-600/20 via-teal-600/10 to-slate-900',
    borderColor: 'border-emerald-500/30 hover:border-emerald-500/60',
    accentColor: 'text-emerald-400',
    badgeBg: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/40',
    description: 'Campogramas posicionales, cartera y promesas monitorizadas en Segunda RFEF.',
  }
];

const SUBFOLDERS_MENSUALES = SUBFOLDERS_RFEF;

const MONTH_FOLDERS = [
  {
    id: 'septiembre',
    title: 'SEPTIEMBRE',
    shortTitle: 'Septiembre',
    description: 'Campogramas posicionales y alineaciones del mes de Septiembre 2026',
    gradient: 'from-amber-600/20 via-orange-600/10 to-slate-900',
    borderColor: 'border-amber-500/30 hover:border-amber-500/60',
    accentColor: 'text-amber-400',
    badgeBg: 'bg-amber-950/60 text-amber-300 border-amber-800/40',
  },
  {
    id: 'octubre',
    title: 'OCTUBRE',
    shortTitle: 'Octubre',
    description: 'Campogramas posicionales y alineaciones del mes de Octubre 2026',
    gradient: 'from-orange-600/20 via-rose-600/10 to-slate-900',
    borderColor: 'border-orange-500/30 hover:border-orange-500/60',
    accentColor: 'text-orange-400',
    badgeBg: 'bg-orange-950/60 text-orange-300 border-orange-800/40',
  },
  {
    id: 'noviembre',
    title: 'NOVIEMBRE',
    shortTitle: 'Noviembre',
    description: 'Campogramas posicionales y alineaciones del mes de Noviembre 2026',
    gradient: 'from-blue-600/20 via-indigo-600/10 to-slate-900',
    borderColor: 'border-blue-500/30 hover:border-blue-500/60',
    accentColor: 'text-blue-400',
    badgeBg: 'bg-blue-950/60 text-blue-300 border-blue-800/40',
  },
  {
    id: 'diciembre',
    title: 'DICIEMBRE',
    shortTitle: 'Diciembre',
    description: 'Campogramas posicionales y alineaciones del mes de Diciembre 2026',
    gradient: 'from-teal-600/20 via-emerald-600/10 to-slate-900',
    borderColor: 'border-teal-500/30 hover:border-teal-500/60',
    accentColor: 'text-teal-400',
    badgeBg: 'bg-teal-950/60 text-teal-300 border-teal-800/40',
  },
  {
    id: 'enero',
    title: 'ENERO 2027',
    shortTitle: 'Enero 2027',
    description: 'Campogramas posicionales y alineaciones del mes de Enero 2027',
    gradient: 'from-cyan-600/20 via-sky-600/10 to-slate-900',
    borderColor: 'border-cyan-500/30 hover:border-cyan-500/60',
    accentColor: 'text-cyan-400',
    badgeBg: 'bg-cyan-950/60 text-cyan-300 border-cyan-800/40',
  },
  {
    id: 'febrero',
    title: 'FEBRERO 2027',
    shortTitle: 'Febrero 2027',
    description: 'Campogramas posicionales y alineaciones del mes de Febrero 2027',
    gradient: 'from-indigo-600/20 via-purple-600/10 to-slate-900',
    borderColor: 'border-indigo-500/30 hover:border-indigo-500/60',
    accentColor: 'text-indigo-400',
    badgeBg: 'bg-indigo-950/60 text-indigo-300 border-indigo-800/40',
  },
  {
    id: 'marzo',
    title: 'MARZO 2027',
    shortTitle: 'Marzo 2027',
    description: 'Campogramas posicionales y alineaciones del mes de Marzo 2027',
    gradient: 'from-emerald-600/20 via-teal-600/10 to-slate-900',
    borderColor: 'border-emerald-500/30 hover:border-emerald-500/60',
    accentColor: 'text-emerald-400',
    badgeBg: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/40',
  },
  {
    id: 'abril',
    title: 'ABRIL 2027',
    shortTitle: 'Abril 2027',
    description: 'Campogramas posicionales y alineaciones del mes de Abril 2027',
    gradient: 'from-amber-600/20 via-yellow-600/10 to-slate-900',
    borderColor: 'border-amber-500/30 hover:border-amber-500/60',
    accentColor: 'text-amber-400',
    badgeBg: 'bg-amber-950/60 text-amber-300 border-amber-800/40',
  },
  {
    id: 'mayo',
    title: 'MAYO 2027',
    shortTitle: 'Mayo 2027',
    description: 'Campogramas posicionales y alineaciones del mes de Mayo 2027',
    gradient: 'from-rose-600/20 via-pink-600/10 to-slate-900',
    borderColor: 'border-rose-500/30 hover:border-rose-500/60',
    accentColor: 'text-rose-400',
    badgeBg: 'bg-rose-950/60 text-rose-300 border-rose-800/40',
  }
];

const DEFAULT_CAMPOGRAMAS: CampogramaItem[] = [
  // ================= ENERO 2027 =================
  {
    id: 'c_enero_2027_1rfef_g1',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'enero',
    nombre: 'PRIMERA RFEF GRUPO I - ENERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo I (Enero 2027)',
    fechaModificacion: '01/01/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo I en Enero 2027 vinculado a Supabase.'
  },
  {
    id: 'c_enero_2027_1rfef_g2',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'enero',
    nombre: 'PRIMERA RFEF GRUPO II - ENERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo II (Enero 2027)',
    fechaModificacion: '01/01/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo II en Enero 2027 vinculado a Supabase.'
  },
  {
    id: 'c_enero_2027_2rfef_g1',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'enero',
    nombre: 'SEGUNDA RFEF GRUPO I - ENERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo I (Enero 2027)',
    fechaModificacion: '01/01/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo I en Enero 2027 vinculado a Supabase.'
  },
  {
    id: 'c_enero_2027_2rfef_g2',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'enero',
    nombre: 'SEGUNDA RFEF GRUPO II - ENERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo II (Enero 2027)',
    fechaModificacion: '01/01/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo II en Enero 2027 vinculado a Supabase.'
  },
  {
    id: 'c_enero_2027_2rfef_g3',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'enero',
    nombre: 'SEGUNDA RFEF GRUPO III - ENERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo III (Enero 2027)',
    fechaModificacion: '01/01/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo III en Enero 2027 vinculado a Supabase.'
  },
  {
    id: 'c_enero_2027_2rfef_g4',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'enero',
    nombre: 'SEGUNDA RFEF GRUPO IV - ENERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo IV (Enero 2027)',
    fechaModificacion: '01/01/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo IV en Enero 2027 vinculado a Supabase.'
  },
  {
    id: 'c_enero_2027_2rfef_g5',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'enero',
    nombre: 'SEGUNDA RFEF GRUPO V - ENERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo V (Enero 2027)',
    fechaModificacion: '01/01/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo V en Enero 2027 vinculado a Supabase.'
  },

  // ================= FEBRERO 2027 =================
  {
    id: 'c_febrero_2027_1rfef_g1',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'febrero',
    nombre: 'PRIMERA RFEF GRUPO I - FEBRERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo I (Febrero 2027)',
    fechaModificacion: '01/02/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo I en Febrero 2027 vinculado a Supabase.'
  },
  {
    id: 'c_febrero_2027_1rfef_g2',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'febrero',
    nombre: 'PRIMERA RFEF GRUPO II - FEBRERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo II (Febrero 2027)',
    fechaModificacion: '01/02/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo II en Febrero 2027 vinculado a Supabase.'
  },
  {
    id: 'c_febrero_2027_2rfef_g1',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'febrero',
    nombre: 'SEGUNDA RFEF GRUPO I - FEBRERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo I (Febrero 2027)',
    fechaModificacion: '01/02/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo I en Febrero 2027 vinculado a Supabase.'
  },
  {
    id: 'c_febrero_2027_2rfef_g2',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'febrero',
    nombre: 'SEGUNDA RFEF GRUPO II - FEBRERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo II (Febrero 2027)',
    fechaModificacion: '01/02/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo II en Febrero 2027 vinculado a Supabase.'
  },
  {
    id: 'c_febrero_2027_2rfef_g3',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'febrero',
    nombre: 'SEGUNDA RFEF GRUPO III - FEBRERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo III (Febrero 2027)',
    fechaModificacion: '01/02/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo III en Febrero 2027 vinculado a Supabase.'
  },
  {
    id: 'c_febrero_2027_2rfef_g4',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'febrero',
    nombre: 'SEGUNDA RFEF GRUPO IV - FEBRERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo IV (Febrero 2027)',
    fechaModificacion: '01/02/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo IV en Febrero 2027 vinculado a Supabase.'
  },
  {
    id: 'c_febrero_2027_2rfef_g5',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'febrero',
    nombre: 'SEGUNDA RFEF GRUPO V - FEBRERO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo V (Febrero 2027)',
    fechaModificacion: '01/02/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo V en Febrero 2027 vinculado a Supabase.'
  },

  // ================= MARZO 2027 =================
  {
    id: 'c_marzo_2027_1rfef_g1',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'marzo',
    nombre: 'PRIMERA RFEF GRUPO I - MARZO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo I (Marzo 2027)',
    fechaModificacion: '01/03/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo I en Marzo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_marzo_2027_1rfef_g2',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'marzo',
    nombre: 'PRIMERA RFEF GRUPO II - MARZO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo II (Marzo 2027)',
    fechaModificacion: '01/03/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo II en Marzo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_marzo_2027_2rfef_g1',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'marzo',
    nombre: 'SEGUNDA RFEF GRUPO I - MARZO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo I (Marzo 2027)',
    fechaModificacion: '01/03/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo I en Marzo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_marzo_2027_2rfef_g2',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'marzo',
    nombre: 'SEGUNDA RFEF GRUPO II - MARZO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo II (Marzo 2027)',
    fechaModificacion: '01/03/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo II en Marzo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_marzo_2027_2rfef_g3',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'marzo',
    nombre: 'SEGUNDA RFEF GRUPO III - MARZO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo III (Marzo 2027)',
    fechaModificacion: '01/03/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo III en Marzo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_marzo_2027_2rfef_g4',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'marzo',
    nombre: 'SEGUNDA RFEF GRUPO IV - MARZO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo IV (Marzo 2027)',
    fechaModificacion: '01/03/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo IV en Marzo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_marzo_2027_2rfef_g5',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'marzo',
    nombre: 'SEGUNDA RFEF GRUPO V - MARZO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo V (Marzo 2027)',
    fechaModificacion: '01/03/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo V en Marzo 2027 vinculado a Supabase.'
  },

  // ================= ABRIL 2027 =================
  {
    id: 'c_abril_2027_1rfef_g1',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'abril',
    nombre: 'PRIMERA RFEF GRUPO I - ABRIL 2027',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo I (Abril 2027)',
    fechaModificacion: '01/04/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo I en Abril 2027 vinculado a Supabase.'
  },
  {
    id: 'c_abril_2027_1rfef_g2',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'abril',
    nombre: 'PRIMERA RFEF GRUPO II - ABRIL 2027',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo II (Abril 2027)',
    fechaModificacion: '01/04/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo II en Abril 2027 vinculado a Supabase.'
  },
  {
    id: 'c_abril_2027_2rfef_g1',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'abril',
    nombre: 'SEGUNDA RFEF GRUPO I - ABRIL 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo I (Abril 2027)',
    fechaModificacion: '01/04/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo I en Abril 2027 vinculado a Supabase.'
  },
  {
    id: 'c_abril_2027_2rfef_g2',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'abril',
    nombre: 'SEGUNDA RFEF GRUPO II - ABRIL 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo II (Abril 2027)',
    fechaModificacion: '01/04/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo II en Abril 2027 vinculado a Supabase.'
  },
  {
    id: 'c_abril_2027_2rfef_g3',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'abril',
    nombre: 'SEGUNDA RFEF GRUPO III - ABRIL 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo III (Abril 2027)',
    fechaModificacion: '01/04/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo III en Abril 2027 vinculado a Supabase.'
  },
  {
    id: 'c_abril_2027_2rfef_g4',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'abril',
    nombre: 'SEGUNDA RFEF GRUPO IV - ABRIL 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo IV (Abril 2027)',
    fechaModificacion: '01/04/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo IV en Abril 2027 vinculado a Supabase.'
  },
  {
    id: 'c_abril_2027_2rfef_g5',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'abril',
    nombre: 'SEGUNDA RFEF GRUPO V - ABRIL 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo V (Abril 2027)',
    fechaModificacion: '01/04/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo V en Abril 2027 vinculado a Supabase.'
  },

  // ================= MAYO 2027 =================
  {
    id: 'c_mayo_2027_1rfef_g1',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'mayo',
    nombre: 'PRIMERA RFEF GRUPO I - MAYO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo I (Mayo 2027)',
    fechaModificacion: '01/05/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo I en Mayo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_mayo_2027_1rfef_g2',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'mayo',
    nombre: 'PRIMERA RFEF GRUPO II - MAYO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo II (Mayo 2027)',
    fechaModificacion: '01/05/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo II en Mayo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_mayo_2027_2rfef_g1',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'mayo',
    nombre: 'SEGUNDA RFEF GRUPO I - MAYO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo I (Mayo 2027)',
    fechaModificacion: '01/05/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo I en Mayo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_mayo_2027_2rfef_g2',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'mayo',
    nombre: 'SEGUNDA RFEF GRUPO II - MAYO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo II (Mayo 2027)',
    fechaModificacion: '01/05/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo II en Mayo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_mayo_2027_2rfef_g3',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'mayo',
    nombre: 'SEGUNDA RFEF GRUPO III - MAYO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo III (Mayo 2027)',
    fechaModificacion: '01/05/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo III en Mayo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_mayo_2027_2rfef_g4',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'mayo',
    nombre: 'SEGUNDA RFEF GRUPO IV - MAYO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo IV (Mayo 2027)',
    fechaModificacion: '01/05/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo IV en Mayo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_mayo_2027_2rfef_g5',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'mayo',
    nombre: 'SEGUNDA RFEF GRUPO V - MAYO 2027',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo V (Mayo 2027)',
    fechaModificacion: '01/05/2027',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo V en Mayo 2027 vinculado a Supabase.'
  },
  {
    id: 'c_diciembre_2026_1rfef_g1',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'diciembre',
    nombre: 'PRIMERA RFEF GRUPO I - DICIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo I (Diciembre 2026)',
    fechaModificacion: '01/12/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo I en Diciembre 2026 vinculado a Supabase.'
  },
  {
    id: 'c_diciembre_2026_1rfef_g2',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'diciembre',
    nombre: 'PRIMERA RFEF GRUPO II - DICIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo II (Diciembre 2026)',
    fechaModificacion: '01/12/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo II en Diciembre 2026 vinculado a Supabase.'
  },
  {
    id: 'c_diciembre_2026_2rfef_g1',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'diciembre',
    nombre: 'SEGUNDA RFEF GRUPO I - DICIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo I (Diciembre 2026)',
    fechaModificacion: '01/12/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo I en Diciembre 2026 vinculado a Supabase.'
  },
  {
    id: 'c_diciembre_2026_2rfef_g2',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'diciembre',
    nombre: 'SEGUNDA RFEF GRUPO II - DICIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo II (Diciembre 2026)',
    fechaModificacion: '01/12/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo II en Diciembre 2026 vinculado a Supabase.'
  },
  {
    id: 'c_diciembre_2026_2rfef_g3',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'diciembre',
    nombre: 'SEGUNDA RFEF GRUPO III - DICIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo III (Diciembre 2026)',
    fechaModificacion: '01/12/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo III en Diciembre 2026 vinculado a Supabase.'
  },
  {
    id: 'c_diciembre_2026_2rfef_g4',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'diciembre',
    nombre: 'SEGUNDA RFEF GRUPO IV - DICIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo IV (Diciembre 2026)',
    fechaModificacion: '01/12/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo IV en Diciembre 2026 vinculado a Supabase.'
  },
  {
    id: 'c_diciembre_2026_2rfef_g5',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'diciembre',
    nombre: 'SEGUNDA RFEF GRUPO V - DICIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Segunda RFEF Grupo V (Diciembre 2026)',
    fechaModificacion: '01/12/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo V en Diciembre 2026 vinculado a Supabase.'
  },
  {
    id: 'c_noviembre_2026_1rfef_g1',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'noviembre',
    nombre: 'PRIMERA RFEF GRUPO I - NOVIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo I (Noviembre 2026)',
    fechaModificacion: '01/11/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo I en Noviembre 2026 vinculado a Supabase.'
  },
  {
    id: 'c_noviembre_2026_1rfef_g2',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'noviembre',
    nombre: 'PRIMERA RFEF GRUPO II - NOVIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo II (Noviembre 2026)',
    fechaModificacion: '01/11/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo II en Noviembre 2026 vinculado a Supabase.'
  },
  {
    id: 'c_octubre_2026_1rfef_g1',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'octubre',
    nombre: 'PRIMERA RFEF GRUPO I - OCTUBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo I (Octubre 2026)',
    fechaModificacion: '01/10/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo I en Octubre 2026 vinculado a Supabase.'
  },
  {
    id: 'c_octubre_2026_1rfef_g2',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'octubre',
    nombre: 'PRIMERA RFEF GRUPO II - OCTUBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo II (Octubre 2026)',
    fechaModificacion: '01/10/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo II en Octubre 2026 vinculado a Supabase.'
  },
  {
    id: 'c_septiembre_2026_1rfef_g1',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'septiembre',
    nombre: 'PRIMERA RFEF GRUPO I - SEPTIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo I (Septiembre 2026)',
    fechaModificacion: '01/09/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo I en Septiembre 2026 vinculado a Supabase.'
  },
  {
    id: 'c_septiembre_2026_1rfef_g2',
    folderId: 'mensuales',
    subFolderId: '1rfef',
    monthFolderId: 'septiembre',
    nombre: 'PRIMERA RFEF GRUPO II - SEPTIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación táctica para Primera RFEF Grupo II (Septiembre 2026)',
    fechaModificacion: '01/09/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Primera RFEF Grupo II en Septiembre 2026 vinculado a Supabase.'
  },
  // --- INVIERNO (1ª RFEF G1-G2 + 2ª RFEF G1-G5) ---
  {
    id: 'c_invierno_1rfef_g1',
    folderId: 'invierno',
    subFolderId: '1rfef',
    nombre: 'PRIMERA RFEF GRUPO I - INVIERNO',
    descripcion: 'Campograma y planificación de mercado invernal para Primera RFEF Grupo I',
    fechaModificacion: '20/01/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de invierno para Primera RFEF Grupo I vinculado a Supabase.'
  },
  {
    id: 'c_invierno_1rfef_g2',
    folderId: 'invierno',
    subFolderId: '1rfef',
    nombre: 'PRIMERA RFEF GRUPO II - INVIERNO',
    descripcion: 'Campograma y planificación de mercado invernal para Primera RFEF Grupo II',
    fechaModificacion: '20/01/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de invierno para Primera RFEF Grupo II vinculado a Supabase.'
  },
  {
    id: 'c_invierno_2rfef_g1',
    folderId: 'invierno',
    subFolderId: '2rfef',
    nombre: 'SEGUNDA RFEF GRUPO I - INVIERNO',
    descripcion: 'Campograma y planificación de mercado invernal para Segunda RFEF Grupo I',
    fechaModificacion: '20/01/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de invierno para Segunda RFEF Grupo I vinculado a Supabase.'
  },
  {
    id: 'c_invierno_2rfef_g2',
    folderId: 'invierno',
    subFolderId: '2rfef',
    nombre: 'SEGUNDA RFEF GRUPO II - INVIERNO',
    descripcion: 'Campograma y planificación de mercado invernal para Segunda RFEF Grupo II',
    fechaModificacion: '20/01/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de invierno para Segunda RFEF Grupo II vinculado a Supabase.'
  },
  {
    id: 'c_invierno_2rfef_g3',
    folderId: 'invierno',
    subFolderId: '2rfef',
    nombre: 'SEGUNDA RFEF GRUPO III - INVIERNO',
    descripcion: 'Campograma y planificación de mercado invernal para Segunda RFEF Grupo III',
    fechaModificacion: '20/01/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de invierno para Segunda RFEF Grupo III vinculado a Supabase.'
  },
  {
    id: 'c_invierno_2rfef_g4',
    folderId: 'invierno',
    subFolderId: '2rfef',
    nombre: 'SEGUNDA RFEF GRUPO IV - INVIERNO',
    descripcion: 'Campograma y planificación de mercado invernal para Segunda RFEF Grupo IV',
    fechaModificacion: '20/01/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de invierno para Segunda RFEF Grupo IV vinculado a Supabase.'
  },
  {
    id: 'c_invierno_2rfef_g5',
    folderId: 'invierno',
    subFolderId: '2rfef',
    nombre: 'SEGUNDA RFEF GRUPO V - INVIERNO',
    descripcion: 'Campograma y planificación de mercado invernal para Segunda RFEF Grupo V',
    fechaModificacion: '20/01/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de invierno para Segunda RFEF Grupo V vinculado a Supabase.'
  },
  // --- VERANO (1ª RFEF G1-G2 + 2ª RFEF G1-G5) ---
  {
    id: 'c_verano_1rfef_g1',
    folderId: 'verano',
    subFolderId: '1rfef',
    nombre: 'PRIMERA RFEF GRUPO I - VERANO',
    descripcion: 'Campograma y planificación de mercado estival para Primera RFEF Grupo I',
    fechaModificacion: '22/07/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de verano para Primera RFEF Grupo I vinculado a Supabase.'
  },
  {
    id: 'c_verano_1rfef_g2',
    folderId: 'verano',
    subFolderId: '1rfef',
    nombre: 'PRIMERA RFEF GRUPO II - VERANO',
    descripcion: 'Campograma y planificación de mercado estival para Primera RFEF Grupo II',
    fechaModificacion: '22/07/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de verano para Primera RFEF Grupo II vinculado a Supabase.'
  },
  {
    id: 'c_verano_2rfef_g1',
    folderId: 'verano',
    subFolderId: '2rfef',
    nombre: 'SEGUNDA RFEF GRUPO I - VERANO',
    descripcion: 'Campograma y planificación de mercado estival para Segunda RFEF Grupo I',
    fechaModificacion: '22/07/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de verano para Segunda RFEF Grupo I vinculado a Supabase.'
  },
  {
    id: 'c_verano_2rfef_g2',
    folderId: 'verano',
    subFolderId: '2rfef',
    nombre: 'SEGUNDA RFEF GRUPO II - VERANO',
    descripcion: 'Campograma y planificación de mercado estival para Segunda RFEF Grupo II',
    fechaModificacion: '22/07/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de verano para Segunda RFEF Grupo II vinculado a Supabase.'
  },
  {
    id: 'c_verano_2rfef_g3',
    folderId: 'verano',
    subFolderId: '2rfef',
    nombre: 'SEGUNDA RFEF GRUPO III - VERANO',
    descripcion: 'Campograma y planificación de mercado estival para Segunda RFEF Grupo III',
    fechaModificacion: '22/07/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de verano para Segunda RFEF Grupo III vinculado a Supabase.'
  },
  {
    id: 'c_verano_2rfef_g4',
    folderId: 'verano',
    subFolderId: '2rfef',
    nombre: 'SEGUNDA RFEF GRUPO IV - VERANO',
    descripcion: 'Campograma y planificación de mercado estival para Segunda RFEF Grupo IV',
    fechaModificacion: '22/07/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de verano para Segunda RFEF Grupo IV vinculado a Supabase.'
  },
  {
    id: 'c_verano_2rfef_g5',
    folderId: 'verano',
    subFolderId: '2rfef',
    nombre: 'SEGUNDA RFEF GRUPO V - VERANO',
    descripcion: 'Campograma y planificación de mercado estival para Segunda RFEF Grupo V',
    fechaModificacion: '22/07/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento y fichajes de verano para Segunda RFEF Grupo V vinculado a Supabase.'
  },
  {
    id: 'c_septiembre_2026_2rfef_g1',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'septiembre',
    nombre: 'SEGUNDA RFEF GRUPO I - SEPTIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación para Segunda RFEF Grupo I',
    fechaModificacion: '01/09/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo I en Septiembre 2026.'
  },
  {
    id: 'c_septiembre_2026_2rfef_g2',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'septiembre',
    nombre: 'SEGUNDA RFEF GRUPO II - SEPTIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación para Segunda RFEF Grupo II',
    fechaModificacion: '01/09/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo II en Septiembre 2026.'
  },
  {
    id: 'c_septiembre_2026_2rfef_g3',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'septiembre',
    nombre: 'SEGUNDA RFEF GRUPO III - SEPTIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación para Segunda RFEF Grupo III',
    fechaModificacion: '01/09/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo III en Septiembre 2026.'
  },
  {
    id: 'c_septiembre_2026_2rfef_g4',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'septiembre',
    nombre: 'SEGUNDA RFEF GRUPO IV - SEPTIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación para Segunda RFEF Grupo IV',
    fechaModificacion: '01/09/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo IV en Septiembre 2026.'
  },
  {
    id: 'c_septiembre_2026_2rfef_g5',
    folderId: 'mensuales',
    subFolderId: '2rfef',
    monthFolderId: 'septiembre',
    nombre: 'SEGUNDA RFEF GRUPO V - SEPTIEMBRE 2026',
    descripcion: 'Campograma mensual y alineación para Segunda RFEF Grupo V',
    fechaModificacion: '01/09/2026',
    formation: '4-4-2',
    monthlyView: false,
    assignments: {},
    monthlyAssignments: {},
    notes: 'Campograma de seguimiento para Segunda RFEF Grupo V en Septiembre 2026.'
  }
];

export default function TacticalBoard({ players, showNotification, onUpdatePlayer, onOpenPlayerReport, onBack }: TacticalBoardProps) {
  // Folder Navigation State
  const [currentFolder, setCurrentFolder] = useState<CampogramaFolderId | null>(null);
  const [currentSubFolder, setCurrentSubFolder] = useState<CampogramaSubFolderId | null>(null);
  // Helpers for persistent deleted campogramas tracking & sanitization across AI Studio and Vercel
  const getLocalDeletedCampogramaIds = (): string[] => {
    const DEFAULT_DELETED = [
      'c_mensual_principal',
      'c_mensual_enero',
      'c_mensual_2rfef_principal',
      'c_enero_2026_2rfef_g1',
      'c_agosto_2026_1rfef_g1',
      'c_agosto_2026_1rfef_g2',
      'c_invierno_principal',
      'c_invierno_refuerzos',
      'c_verano_principal',
      'c_verano_plantilla'
    ];
    try {
      const saved = localStorage.getItem('scouting_deleted_campogramas_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return Array.from(new Set([...DEFAULT_DELETED, ...parsed]));
        }
      }
    } catch (e) {}
    return DEFAULT_DELETED;
  };

  const saveLocalDeletedCampogramaIds = (ids: string[]) => {
    try {
      localStorage.setItem('scouting_deleted_campogramas_v2', JSON.stringify(ids));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      dbSaveSetting('deleted_campogramas', ids).catch(console.error);
    }
  };

  const sanitizeCampogramas = (
    items: CampogramaItem[],
    validPlayersList: ScoutedPlayer[],
    deletedCampogramaIds: Set<string>
  ): CampogramaItem[] => {
    const validPlayerIds = new Set(validPlayersList.map(p => p.id));

    // 1. Omit deleted campogramas
    const activeItems = items.filter(c => c && c.id && !deletedCampogramaIds.has(c.id));

    // 2. Clean invalid/deleted player IDs from assignments & monthlyAssignments + migrate month folder to Septiembre
    const processed = activeItems.map(item => {
      let assignmentsChanged = false;
      let monthlyChanged = false;
      let folderChanged = false;

      let monthFolderId = item.monthFolderId;
      let nombre = item.nombre;
      let id = item.id;
      let notes = item.notes;

      if (item.folderId === 'mensuales') {
        if (!monthFolderId || monthFolderId === 'agosto') {
          monthFolderId = 'septiembre';
          folderChanged = true;
        }
        if (id && id.includes('c_agosto_2026_')) {
          id = id.replace('c_agosto_2026_', 'c_septiembre_2026_');
          folderChanged = true;
        }
        if (nombre && nombre.includes('AGOSTO')) {
          nombre = nombre.replace(/AGOSTO/g, 'SEPTIEMBRE');
          folderChanged = true;
        } else if (nombre && nombre.includes('Agosto')) {
          nombre = nombre.replace(/Agosto/g, 'Septiembre');
          folderChanged = true;
        }
        if (notes && notes.includes('Agosto')) {
          notes = notes.replace(/Agosto/g, 'Septiembre');
          folderChanged = true;
        }
      }

      const newAssignments: AssignedPositions = {};
      if (item.assignments) {
        Object.entries(item.assignments).forEach(([pos, pid]) => {
          if (pid && validPlayerIds.has(pid)) {
            newAssignments[pos] = pid;
          } else {
            assignmentsChanged = true;
          }
        });
      }

      const newMonthly: { [pos: string]: string[] } = {};
      if (item.monthlyAssignments) {
        Object.entries(item.monthlyAssignments).forEach(([pos, pids]) => {
          if (Array.isArray(pids)) {
            const validList = pids.filter(pid => validPlayerIds.has(pid));
            if (validList.length !== pids.length) {
              monthlyChanged = true;
            }
            if (validList.length > 0) {
              newMonthly[pos] = validList;
            }
          }
        });
      }

      if (assignmentsChanged || monthlyChanged || folderChanged) {
        return {
          ...item,
          id,
          monthFolderId,
          nombre,
          notes,
          assignments: newAssignments,
          monthlyAssignments: newMonthly,
          fechaModificacion: item.fechaModificacion || new Date().toLocaleDateString('es-ES'),
          updatedAt: Date.now()
        };
      }

      return item;
    });

    // 3. Deduplicate by ID to guarantee unique React keys and consistent state
    const deduplicatedMap = new Map<string, CampogramaItem>();
    processed.forEach(item => {
      if (!item || !item.id) return;
      const existing = deduplicatedMap.get(item.id);
      if (!existing) {
        deduplicatedMap.set(item.id, item);
      } else {
        const existingAssignmentsCount = Object.keys(existing.assignments || {}).length;
        const currentAssignmentsCount = Object.keys(item.assignments || {}).length;
        const existingTime = existing.updatedAt || 0;
        const currentTime = item.updatedAt || 0;

        if (
          currentAssignmentsCount > existingAssignmentsCount ||
          (currentAssignmentsCount === existingAssignmentsCount && currentTime >= existingTime)
        ) {
          deduplicatedMap.set(item.id, item);
        }
      }
    });

    return Array.from(deduplicatedMap.values());
  };

  const [currentMonthFolder, setCurrentMonthFolder] = useState<string | null>(null);
  const [activeCampogramaId, setActiveCampogramaId] = useState<string | null>(null);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [activeSqlTab, setActiveSqlTab] = useState<
    '2rfef_g1' | '2027_full' | 'enero_2027' | 'febrero_2027' | 'marzo_2027' | 'abril_2027' | 'mayo_2027' |
    'diciembre' | 'noviembre' | 'octubre' | 'septiembre' | 'sistemas_pos' | 'live' | 'full' | 'vercel'
  >('2rfef_g1');
  const [selectedItemForSql, setSelectedItemForSql] = useState<CampogramaItem | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  const [campogramas, setCampogramas] = useState<CampogramaItem[]>(() => {
    const deletedSet = new Set(getLocalDeletedCampogramaIds());
    try {
      const saved = localStorage.getItem('DEPARTAMENTO_SCOUTING_CAMPOGRAMAS_V2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((p: any) => p?.id));
          const missingDefaults = DEFAULT_CAMPOGRAMAS.filter(d => !existingIds.has(d.id) && !deletedSet.has(d.id));
          const mergedList = [...parsed, ...missingDefaults];
          const clean = sanitizeCampogramas(mergedList, players, deletedSet);
          localStorage.setItem('DEPARTAMENTO_SCOUTING_CAMPOGRAMAS_V2', JSON.stringify(clean));
          return clean;
        }
      }
    } catch (e) {
      console.error('Error reading saved campogramas:', e);
    }
    const defaultClean = sanitizeCampogramas(DEFAULT_CAMPOGRAMAS, players, deletedSet);
    return defaultClean;
  });

  // Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newFormation, setNewFormation] = useState<'4-4-2' | '4-3-3' | '4-2-3-1' | '3-5-2' | '5-4-1' | '4-1-4-1'>('4-4-2');
  const [newMonthlyView, setNewMonthlyView] = useState(true);
  const [newSubFolder, setNewSubFolder] = useState<CampogramaSubFolderId>('1rfef');

  const [editingCampograma, setEditingCampograma] = useState<CampogramaItem | null>(null);
  const [editTitleInput, setEditTitleInput] = useState('');
  const [campogramaToDelete, setCampogramaToDelete] = useState<{ id: string; nombre: string } | null>(null);

  // Load campogramas from cloud (Supabase) on mount if available
  useEffect(() => {
    // Purge target deleted campogramas from Supabase immediately
    if (isSupabaseConfigured()) {
      const toPurge = ['c_agosto_2026_1rfef_g1', 'c_agosto_2026_1rfef_g2'];
      toPurge.forEach(id => dbDeleteCampograma(id).catch(() => {}));
    }

    if (!isSupabaseConfigured()) return;

    Promise.all([
      dbFetchCampogramas(),
      dbFetchSetting<string[]>('deleted_campogramas', [])
    ]).then(([remoteCampogramas, remoteDeletedIds]) => {
      const localDeleted = getLocalDeletedCampogramaIds();
      const combinedDeletedIds = Array.from(new Set([...localDeleted, ...(Array.isArray(remoteDeletedIds) ? remoteDeletedIds : [])]));
      saveLocalDeletedCampogramaIds(combinedDeletedIds);
      const deletedSet = new Set(combinedDeletedIds);

      setCampogramas((prev) => {
        const map = new Map<string, CampogramaItem>();

        // 1. Current local state
        prev.forEach(c => {
          if (c && c.id && !deletedSet.has(c.id)) map.set(c.id, c);
        });

        // 2. Remote items from Supabase scouting_campogramas
        if (Array.isArray(remoteCampogramas) && remoteCampogramas.length > 0) {
          remoteCampogramas.forEach(remoteItem => {
            if (!remoteItem || !remoteItem.id || deletedSet.has(remoteItem.id)) return;
            const localItem = map.get(remoteItem.id);
            if (!localItem) {
              map.set(remoteItem.id, remoteItem);
            } else {
              const localTime = localItem.updatedAt || 0;
              const remoteTime = remoteItem.updatedAt || 0;
              if (remoteTime >= localTime) {
                map.set(remoteItem.id, remoteItem);
              }
            }
          });
        }

        const rawList = Array.from(map.values());
        const cleaned = sanitizeCampogramas(rawList, players, deletedSet);
        localStorage.setItem('DEPARTAMENTO_SCOUTING_CAMPOGRAMAS_V2', JSON.stringify(cleaned));
        dbBulkUpsertCampogramas(cleaned).catch(() => {});
        return cleaned;
      });
    }).catch(err => {
      console.warn('Error fetching campogramas from Supabase on mount:', err);
    });
  }, []);

  // Auto-purge deleted players from campogramas whenever players list changes
  useEffect(() => {
    const deletedSet = new Set(getLocalDeletedCampogramaIds());
    const sanitized = sanitizeCampogramas(campogramas, players, deletedSet);
    
    const originalStr = JSON.stringify(campogramas);
    const sanitizedStr = JSON.stringify(sanitized);
    if (originalStr !== sanitizedStr) {
      setCampogramas(sanitized);
      localStorage.setItem('DEPARTAMENTO_SCOUTING_CAMPOGRAMAS_V2', sanitizedStr);
      dbBulkUpsertCampogramas(sanitized).catch(() => {});
    }
  }, [players]);

  // Save campogramas to localStorage and cloud on change
  useEffect(() => {
    try {
      localStorage.setItem('DEPARTAMENTO_SCOUTING_CAMPOGRAMAS_V2', JSON.stringify(campogramas));
    } catch (e) {
      console.error('Error saving campogramas:', e);
    }
    dbBulkUpsertCampogramas(campogramas).catch(() => {});
  }, [campogramas]);

  // Cloud Sync & Backup Functions for Campogramas
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);

  const handleSyncCampogramasWithCloud = async () => {
    if (!isSupabaseConfigured()) {
      showNotification('Supabase no está configurado aún. Agrega VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en tus variables.', 'info');
      return;
    }
    setIsSyncingCloud(true);
    showNotification('Sincronizando campogramas con la tabla scouting_campogramas en Supabase...', 'info');
    try {
      const [remoteCampogramas, remoteDeletedIds] = await Promise.all([
        dbFetchCampogramas(),
        dbFetchSetting<string[]>('deleted_campogramas', [])
      ]);

      const localDeleted = getLocalDeletedCampogramaIds();
      const combinedDeletedIds = Array.from(new Set([...localDeleted, ...(Array.isArray(remoteDeletedIds) ? remoteDeletedIds : [])]));
      saveLocalDeletedCampogramaIds(combinedDeletedIds);
      const deletedSet = new Set(combinedDeletedIds);

      const map = new Map<string, CampogramaItem>();

      campogramas.forEach(c => {
        if (c && c.id && !deletedSet.has(c.id)) map.set(c.id, c);
      });

      if (Array.isArray(remoteCampogramas) && remoteCampogramas.length > 0) {
        remoteCampogramas.forEach(remoteItem => {
          if (!remoteItem || !remoteItem.id || deletedSet.has(remoteItem.id)) return;
          const localItem = map.get(remoteItem.id);
          if (!localItem) {
            map.set(remoteItem.id, remoteItem);
          } else {
            const localTime = localItem.updatedAt || 0;
            const remoteTime = remoteItem.updatedAt || 0;
            if (remoteTime >= localTime) {
              map.set(remoteItem.id, remoteItem);
            }
          }
        });
      }

      const merged = sanitizeCampogramas(Array.from(map.values()), players, deletedSet);
      setCampogramas(merged);
      await dbBulkUpsertCampogramas(merged);
      await dbSaveSetting('deleted_campogramas', combinedDeletedIds);
      localStorage.setItem('DEPARTAMENTO_SCOUTING_CAMPOGRAMAS_V2', JSON.stringify(merged));
      showNotification('¡Campogramas vinculados y sincronizados exitosamente en la tabla "scouting_campogramas" de Supabase!', 'success');
    } catch (err: any) {
      console.error('Error syncing campogramas:', err);
      showNotification(`Error al sincronizar con Supabase: ${err?.message || 'Error de conexión'}`, 'error');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleExportCampogramasJSON = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(campogramas, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `campogramas_scouting_backup_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showNotification('Copia de seguridad de campogramas (JSON) descargada con éxito', 'success');
    } catch (e) {
      showNotification('Error al exportar JSON de campogramas', 'error');
    }
  };

  const handleImportCampogramasJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (!Array.isArray(parsed)) {
          showNotification('El archivo JSON debe contener una lista de campogramas válidos', 'error');
          return;
        }
        const map = new Map<string, CampogramaItem>();
        campogramas.forEach(c => map.set(c.id, c));
        parsed.forEach((c: CampogramaItem) => {
          if (c.id && c.nombre) {
            map.set(c.id, {
              ...c,
              updatedAt: Date.now()
            });
          }
        });
        const merged = Array.from(map.values());
        setCampogramas(merged);
        await dbSaveSetting('campogramas', merged);
        localStorage.setItem('DEPARTAMENTO_SCOUTING_CAMPOGRAMAS_V2', JSON.stringify(merged));
        showNotification(`¡${parsed.length} campogramas importados e integrados correctamente!`, 'success');
      } catch (err) {
        showNotification('Error al leer o procesar el archivo JSON de campogramas', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const [showQuickAddPlayerModal, setShowQuickAddPlayerModal] = useState(false);
  const [quickPlayerName, setQuickPlayerName] = useState('');
  const [quickPlayerTeam, setQuickPlayerTeam] = useState('');
  const [quickPlayerCategory, setQuickPlayerCategory] = useState('Primera RFEF');
  const [quickPlayerPos, setQuickPlayerPos] = useState('Mediocentro');
  const [quickPlayerYear, setQuickPlayerYear] = useState('2001');
  const [quickPlayerFoot, setQuickPlayerFoot] = useState('Diestro');
  const [quickPlayerRec, setQuickPlayerRec] = useState('SEGUIR');
  const [quickPlayerRating, setQuickPlayerRating] = useState('7');

  const handleCreateQuickPlayer = () => {
    if (!quickPlayerName.trim()) {
      showNotification('Escribe el nombre del jugador para crearlo', 'error');
      return;
    }

    const newPlayerPayload: Omit<ScoutedPlayer, 'id' | 'fechaRegistro'> = {
      nombre: quickPlayerName.trim(),
      equipo: quickPlayerTeam.trim() || 'Sin Equipo',
      categoria: quickPlayerCategory,
      posicion: quickPlayerPos,
      anoNacimiento: Number(quickPlayerYear) || 2000,
      lateralidad: quickPlayerFoot,
      calificacion: Number(quickPlayerRating) || 7,
      recomendacion: quickPlayerRec,
      notas: 'Creado desde el Campograma Táctico y sincronizado en Supabase',
      atributos: { fisico: 7, tecnica: 7, tactica: 7, mental: 7 }
    };

    if (onUpdatePlayer) {
      onUpdatePlayer(newPlayerPayload as ScoutedPlayer);
      showNotification(`Jugador "${quickPlayerName}" guardado y registrado en Supabase.`, 'success');
    }

    setShowQuickAddPlayerModal(false);
    setQuickPlayerName('');
    setQuickPlayerTeam('');
  };

  // Active Campograma helper
  const activeCamp = campogramas.find(c => c.id === activeCampogramaId) || null;

  // Pitch Editor States synchronized with activeCamp
  const [formation, setFormation] = useState<'4-4-2' | '4-3-3' | '4-2-3-1' | '3-5-2' | '5-4-1' | '4-1-4-1'>('4-4-2');
  const [monthlyView, setMonthlyView] = useState<boolean>(true);
  const [assignments, setAssignments] = useState<AssignedPositions>({});
  const [monthlyAssignments, setMonthlyAssignments] = useState<{ [positionId: string]: string[] }>({});
  const [notes, setNotes] = useState<string>('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [draggingSourcePos, setDraggingSourcePos] = useState<string | null>(null);
  const [teamFilter, setTeamFilter] = useState<string>('All');
  const [positionFilter, setPositionFilter] = useState<string>('All');

  // When activeCamp changes, load its data into Pitch Editor state
  useEffect(() => {
    if (activeCamp) {
      setFormation(activeCamp.formation || '4-4-2');
      setMonthlyView(activeCamp.monthlyView ?? true);
      setAssignments(activeCamp.assignments || {});
      setMonthlyAssignments(activeCamp.monthlyAssignments || {});
      setNotes(activeCamp.notes || '');
      setSelectedSlot(null);
    }
  }, [activeCampogramaId]);

  // Helper to save edits back into activeCampograma
  const saveActiveCampData = (updatedFields: Partial<CampogramaItem>) => {
    if (!activeCampogramaId) return;
    setCampogramas(prev => prev.map(item => {
      if (item.id === activeCampogramaId) {
        return {
          ...item,
          ...updatedFields,
          fechaModificacion: new Date().toLocaleDateString('es-ES'),
          updatedAt: Date.now()
        };
      }
      return item;
    }));
  };

  // Update assignments & persist
  const updateAssignments = (newAssignments: AssignedPositions) => {
    setAssignments(newAssignments);
    saveActiveCampData({ assignments: newAssignments });
  };

  const updateMonthlyAssignments = (newMonthly: { [positionId: string]: string[] }) => {
    setMonthlyAssignments(newMonthly);
    saveActiveCampData({ monthlyAssignments: newMonthly });
  };

  const handleFormationChange = (newForm: '4-4-2' | '4-3-3' | '4-2-3-1' | '3-5-2' | '5-4-1' | '4-1-4-1') => {
    setFormation(newForm);
    saveActiveCampData({ formation: newForm });
  };

  const handleMonthlyViewToggle = (val: boolean) => {
    setMonthlyView(val);
    saveActiveCampData({ monthlyView: val });
  };

  const handleNotesChange = (val: string) => {
    setNotes(val);
    saveActiveCampData({ notes: val });
  };

  // Position definitions
  const positions442: PitchPosition[] = [
    { id: 'por', label: 'POR', category: 'Portero', x: 50, y: 88, allowedRoles: ['Portero'] },
    { id: 'ltd', label: 'LTD', category: 'Defensa', x: 15, y: 70, allowedRoles: ['Lateral Derecho', 'Defensa Central'] },
    { id: 'dfc_d', label: 'DFC', category: 'Defensa', x: 38, y: 72, allowedRoles: ['Defensa Central'] },
    { id: 'dfc_i', label: 'DFC', category: 'Defensa', x: 62, y: 72, allowedRoles: ['Defensa Central'] },
    { id: 'lti', label: 'LTI', category: 'Defensa', x: 85, y: 70, allowedRoles: ['Lateral Izquierdo', 'Defensa Central'] },
    { id: 'md', label: 'MD', category: 'Centrocampista', x: 15, y: 44, allowedRoles: ['Extremo Derecho', 'Mediocentro'] },
    { id: 'mc_d', label: 'MC', category: 'Centrocampista', x: 38, y: 46, allowedRoles: ['Mediocentro', 'Mediocentro Defensivo', 'Mediapunta'] },
    { id: 'mc_i', label: 'MC', category: 'Centrocampista', x: 62, y: 46, allowedRoles: ['Mediocentro', 'Mediocentro Defensivo', 'Mediapunta'] },
    { id: 'mi', label: 'MI', category: 'Centrocampista', x: 85, y: 44, allowedRoles: ['Extremo Izquierdo', 'Mediocentro'] },
    { id: 'dc_d', label: 'DC', category: 'Delantero', x: 38, y: 18, allowedRoles: ['Delantero Centro', 'Mediapunta'] },
    { id: 'dc_i', label: 'DC', category: 'Delantero', x: 62, y: 18, allowedRoles: ['Delantero Centro', 'Mediapunta'] },
  ];

  const positions433: PitchPosition[] = [
    { id: 'por', label: 'POR', category: 'Portero', x: 50, y: 88, allowedRoles: ['Portero'] },
    { id: 'ltd', label: 'LTD', category: 'Defensa', x: 15, y: 70, allowedRoles: ['Lateral Derecho', 'Defensa Central'] },
    { id: 'dfc_d', label: 'DFC', category: 'Defensa', x: 38, y: 72, allowedRoles: ['Defensa Central'] },
    { id: 'dfc_i', label: 'DFC', category: 'Defensa', x: 62, y: 72, allowedRoles: ['Defensa Central'] },
    { id: 'lti', label: 'LTI', category: 'Defensa', x: 85, y: 70, allowedRoles: ['Lateral Izquierdo', 'Defensa Central'] },
    { id: 'mcd', label: 'MCD', category: 'Centrocampista', x: 50, y: 56, allowedRoles: ['Mediocentro Defensivo', 'Mediocentro'] },
    { id: 'mc_d', label: 'MC', category: 'Centrocampista', x: 30, y: 40, allowedRoles: ['Mediocentro', 'Mediapunta'] },
    { id: 'mc_i', label: 'MC', category: 'Centrocampista', x: 70, y: 40, allowedRoles: ['Mediocentro', 'Mediapunta'] },
    { id: 'ed', label: 'ED', category: 'Delantero', x: 18, y: 18, allowedRoles: ['Extremo Derecho', 'Delantero Centro'] },
    { id: 'ei', label: 'EI', category: 'Delantero', x: 82, y: 18, allowedRoles: ['Extremo Izquierdo', 'Delantero Centro'] },
    { id: 'dc', label: 'DC', category: 'Delantero', x: 50, y: 15, allowedRoles: ['Delantero Centro', 'Mediapunta'] },
  ];

  const positions4231: PitchPosition[] = [
    { id: 'por', label: 'POR', category: 'Portero', x: 50, y: 88, allowedRoles: ['Portero'] },
    { id: 'ltd', label: 'LTD', category: 'Defensa', x: 15, y: 74, allowedRoles: ['Lateral Derecho', 'Defensa Central'] },
    { id: 'dfc_d', label: 'DFC', category: 'Defensa', x: 36, y: 76, allowedRoles: ['Defensa Central'] },
    { id: 'dfc_i', label: 'DFC', category: 'Defensa', x: 64, y: 76, allowedRoles: ['Defensa Central'] },
    { id: 'lti', label: 'LTI', category: 'Defensa', x: 85, y: 74, allowedRoles: ['Lateral Izquierdo', 'Defensa Central'] },
    { id: 'mcd_d', label: 'MCD', category: 'Centrocampista', x: 35, y: 56, allowedRoles: ['Mediocentro Defensivo', 'Mediocentro'] },
    { id: 'mcd_i', label: 'MCD', category: 'Centrocampista', x: 65, y: 56, allowedRoles: ['Mediocentro Defensivo', 'Mediocentro'] },
    { id: 'mco_d', label: 'MCO/ED', category: 'Centrocampista', x: 18, y: 36, allowedRoles: ['Extremo Derecho', 'Mediocentro', 'Mediapunta'] },
    { id: 'mco', label: 'MCO', category: 'Centrocampista', x: 50, y: 34, allowedRoles: ['Mediapunta', 'Mediocentro'] },
    { id: 'mco_i', label: 'MCO/EI', category: 'Centrocampista', x: 82, y: 36, allowedRoles: ['Extremo Izquierdo', 'Mediocentro', 'Mediapunta'] },
    { id: 'dc', label: 'DC', category: 'Delantero', x: 50, y: 16, allowedRoles: ['Delantero Centro'] },
  ];

  const positions352: PitchPosition[] = [
    { id: 'por', label: 'POR', category: 'Portero', x: 50, y: 88, allowedRoles: ['Portero'] },
    { id: 'dfc_d', label: 'DFC', category: 'Defensa', x: 30, y: 74, allowedRoles: ['Defensa Central'] },
    { id: 'dfc_c', label: 'DFC', category: 'Defensa', x: 50, y: 76, allowedRoles: ['Defensa Central'] },
    { id: 'dfc_i', label: 'DFC', category: 'Defensa', x: 70, y: 74, allowedRoles: ['Defensa Central'] },
    { id: 'car_d', label: 'CAD', category: 'Centrocampista', x: 14, y: 48, allowedRoles: ['Lateral Derecho', 'Extremo Derecho', 'Mediocentro'] },
    { id: 'mc_d', label: 'MC', category: 'Centrocampista', x: 34, y: 46, allowedRoles: ['Mediocentro', 'Mediapunta'] },
    { id: 'mcd', label: 'MCD', category: 'Centrocampista', x: 50, y: 58, allowedRoles: ['Mediocentro Defensivo', 'Mediocentro'] },
    { id: 'mc_i', label: 'MC', category: 'Centrocampista', x: 66, y: 46, allowedRoles: ['Mediocentro', 'Mediapunta'] },
    { id: 'car_i', label: 'CAI', category: 'Centrocampista', x: 86, y: 48, allowedRoles: ['Lateral Izquierdo', 'Extremo Izquierdo', 'Mediocentro'] },
    { id: 'dc_d', label: 'DC', category: 'Delantero', x: 38, y: 20, allowedRoles: ['Delantero Centro', 'Mediapunta'] },
    { id: 'dc_i', label: 'DC', category: 'Delantero', x: 62, y: 20, allowedRoles: ['Delantero Centro', 'Mediapunta'] },
  ];

  const positions541: PitchPosition[] = [
    { id: 'por', label: 'POR', category: 'Portero', x: 50, y: 88, allowedRoles: ['Portero'] },
    { id: 'ltd', label: 'LTD', category: 'Defensa', x: 15, y: 73, allowedRoles: ['Lateral Derecho', 'Defensa Central'] },
    { id: 'dfc_d', label: 'DFC', category: 'Defensa', x: 33, y: 75, allowedRoles: ['Defensa Central'] },
    { id: 'dfc_c', label: 'DFC', category: 'Defensa', x: 50, y: 77, allowedRoles: ['Defensa Central'] },
    { id: 'dfc_i', label: 'DFC', category: 'Defensa', x: 67, y: 75, allowedRoles: ['Defensa Central'] },
    { id: 'lti', label: 'LTI', category: 'Defensa', x: 85, y: 73, allowedRoles: ['Lateral Izquierdo', 'Defensa Central'] },
    { id: 'md', label: 'MD', category: 'Centrocampista', x: 18, y: 46, allowedRoles: ['Extremo Derecho', 'Mediocentro'] },
    { id: 'mc_d', label: 'MC', category: 'Centrocampista', x: 38, y: 48, allowedRoles: ['Mediocentro', 'Mediocentro Defensivo'] },
    { id: 'mc_i', label: 'MC', category: 'Centrocampista', x: 62, y: 48, allowedRoles: ['Mediocentro', 'Mediocentro Defensivo'] },
    { id: 'mi', label: 'MI', category: 'Centrocampista', x: 82, y: 46, allowedRoles: ['Extremo Izquierdo', 'Mediocentro'] },
    { id: 'dc', label: 'DC', category: 'Delantero', x: 50, y: 18, allowedRoles: ['Delantero Centro'] },
  ];

  const positions4141: PitchPosition[] = [
    { id: 'por', label: 'POR', category: 'Portero', x: 50, y: 88, allowedRoles: ['Portero'] },
    { id: 'ltd', label: 'LTD', category: 'Defensa', x: 15, y: 73, allowedRoles: ['Lateral Derecho', 'Defensa Central'] },
    { id: 'dfc_d', label: 'DFC', category: 'Defensa', x: 38, y: 75, allowedRoles: ['Defensa Central'] },
    { id: 'dfc_i', label: 'DFC', category: 'Defensa', x: 62, y: 75, allowedRoles: ['Defensa Central'] },
    { id: 'lti', label: 'LTI', category: 'Defensa', x: 85, y: 73, allowedRoles: ['Lateral Izquierdo', 'Defensa Central'] },
    { id: 'mcd', label: 'MCD', category: 'Centrocampista', x: 50, y: 58, allowedRoles: ['Mediocentro Defensivo', 'Mediocentro'] },
    { id: 'md', label: 'MD', category: 'Centrocampista', x: 18, y: 38, allowedRoles: ['Extremo Derecho', 'Mediocentro'] },
    { id: 'mc_d', label: 'MC', category: 'Centrocampista', x: 36, y: 36, allowedRoles: ['Mediocentro', 'Mediapunta'] },
    { id: 'mc_i', label: 'MC', category: 'Centrocampista', x: 64, y: 36, allowedRoles: ['Mediocentro', 'Mediapunta'] },
    { id: 'mi', label: 'MI', category: 'Centrocampista', x: 82, y: 38, allowedRoles: ['Extremo Izquierdo', 'Mediocentro'] },
    { id: 'dc', label: 'DC', category: 'Delantero', x: 50, y: 16, allowedRoles: ['Delantero Centro'] },
  ];

  const currentPositions = 
    formation === '4-3-3' ? positions433 :
    formation === '4-2-3-1' ? positions4231 :
    formation === '3-5-2' ? positions352 :
    formation === '5-4-1' ? positions541 :
    formation === '4-1-4-1' ? positions4141 :
    positions442;

  // Drag and Drop
  const handleDragStart = (e: React.DragEvent, playerId: string) => {
    e.dataTransfer.setData('playerId', playerId);
    setDraggingSourcePos(null);
  };

  const handlePitchPositionDragStart = (e: React.DragEvent, sourcePosId: string, playerId: string) => {
    e.dataTransfer.setData('playerId', playerId);
    e.dataTransfer.setData('sourcePosId', sourcePosId);
    setDraggingSourcePos(sourcePosId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropOnPosition = (e: React.DragEvent, targetPosId: string) => {
    e.preventDefault();
    const playerId = e.dataTransfer.getData('playerId');
    const sourcePosId = e.dataTransfer.getData('sourcePosId');
    setDraggingSourcePos(null);

    if (!playerId) return;

    const player = players.find(p => p.id === playerId);
    if (!player) return;

    if (monthlyView) {
      appendPlayerToMonthly(targetPosId, player);
      return;
    }

    if (sourcePosId && sourcePosId !== targetPosId) {
      const updated = { ...assignments };
      const existingInTarget = updated[targetPosId];
      updated[targetPosId] = playerId;
      if (existingInTarget) {
        updated[sourcePosId] = existingInTarget;
      } else {
        delete updated[sourcePosId];
      }
      updateAssignments(updated);
      showNotification(`Posición intercambiada en el campograma`, 'success');
      return;
    }

    handleAssignPlayer(targetPosId, player);
  };

  const handleRemoveDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const sourcePosId = e.dataTransfer.getData('sourcePosId');
    setDraggingSourcePos(null);

    if (sourcePosId && !monthlyView) {
      handleAssignPlayer(sourcePosId, null);
    }
  };

  const appendPlayerToMonthly = (slotId: string, player: ScoutedPlayer) => {
    const currentList = monthlyAssignments[slotId] || [];
    if (currentList.includes(player.id)) {
      showNotification(`${player.nombre} ya está en este puesto`, 'info');
      return;
    }
    if (currentList.length >= 5) {
      showNotification('Límite de 5 jugadores por posición alcanzado', 'error');
      return;
    }
    const updated = {
      ...monthlyAssignments,
      [slotId]: [...currentList, player.id]
    };
    updateMonthlyAssignments(updated);
    showNotification(`${player.nombre} añadido a ${slotId.toUpperCase()}`, 'success');
  };

  const removePlayerFromMonthly = (slotId: string, playerId: string) => {
    const currentList = monthlyAssignments[slotId] || [];
    const updatedList = currentList.filter(id => id !== playerId);
    const updated = {
      ...monthlyAssignments,
      [slotId]: updatedList
    };
    updateMonthlyAssignments(updated);
    showNotification('Jugador eliminado de la posición mensual', 'info');
  };

  const handleAssignPlayer = (slotId: string, player: ScoutedPlayer | null) => {
    if (!player) {
      const updated = { ...assignments };
      delete updated[slotId];
      updateAssignments(updated);
      showNotification('Jugador removido de la posición', 'info');
      return;
    }

    const updated = { ...assignments };
    Object.keys(updated).forEach(key => {
      if (updated[key] === player.id) {
        delete updated[key];
      }
    });

    updated[slotId] = player.id;
    updateAssignments(updated);
    showNotification(`${player.nombre} asignado a posición de ${slotId.toUpperCase()}`, 'success');
  };

  const handleClearPitch = () => {
    if (!showClearConfirm) {
      setShowClearConfirm(true);
      setTimeout(() => setShowClearConfirm(false), 4500);
      return;
    }
    if (monthlyView) {
      updateMonthlyAssignments({});
    } else {
      updateAssignments({});
    }
    setShowClearConfirm(false);
    showNotification('Pizarra táctica limpia', 'info');
  };

  // Export PDF
  const handleExportPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const currentFolderName = FOLDERS.find(f => f.id === activeCamp?.folderId)?.title || 'Campogramas';
      const campName = activeCamp?.nombre || 'Campograma Táctico';

      doc.setFillColor(37, 99, 235); // Blue-600
      doc.rect(15, 15, 3, 16, 'F');

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text(`DIRECCIÓN DEPORTIVA — ${campName.toUpperCase()}`, 22, 21);

      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text(`CARPETA: ${currentFolderName.toUpperCase()} | SISTEMA: ${formation.toUpperCase()} | ${monthlyView ? 'MODO POSICIONAL (5xPUESTO)' : 'ALINEACIÓN 11'}`, 22, 27);

      const localTimeStr = new Date().toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(`Fecha: ${localTimeStr}`, 195, 21, { align: 'right' });

      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(15, 32, 195, 32);

      if (monthlyView) {
        let baseStartX = 15;
        let baseStartY = 38;
        
        currentPositions.forEach((pos, index) => {
          const colIndex = index % 2;
          const rowIndex = Math.floor(index / 2);
          const x = baseStartX + colIndex * 93;
          const y = baseStartY + rowIndex * 38;

          doc.setFillColor(248, 250, 252);
          doc.setDrawColor(203, 213, 225);
          doc.setLineWidth(0.25);
          doc.rect(x, y, 88, 34, 'FD');

          doc.setFillColor(30, 41, 59);
          doc.rect(x, y, 88, 6.5, 'F');

          doc.setTextColor(255, 255, 255);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8.5);
          doc.text(`${pos.label} — ${pos.category.toUpperCase()}`, x + 3.5, y + 4.5);

          const assignedIds = monthlyAssignments[pos.id] || [];
          let lineY = y + 12;

          if (assignedIds.length === 0) {
            doc.setTextColor(148, 163, 184);
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(8);
            doc.text('Sin jugadores asignados (Vacante)', x + 5, y + 18);
          } else {
            assignedIds.forEach((pid, pIdx) => {
              const p = players.find(player => player.id === pid);
              if (p) {
                doc.setTextColor(15, 23, 42);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(8);
                const showName = p.nombre.length > 25 ? p.nombre.slice(0, 23) + '..' : p.nombre;
                doc.text(`${pIdx + 1}. ${showName}`, x + 4, lineY);

                doc.setFont('helvetica', 'normal');
                doc.setFontSize(7);
                doc.setTextColor(100, 116, 139);
                const detailText = `${p.anoNacimiento ? `'${String(p.anoNacimiento).slice(-2)}` : ''} | ${p.equipo || 'Sin club'} | ${p.recomendacion || 'Sin evaluar'}`;
                doc.text(detailText, x + 4, lineY + 3.2);

                lineY += 5.2;
              }
            });
          }
        });
      } else {
        // Standard 11 lineup PDF list
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text('TITULARES Y POSICIONES ASIGNADAS', 15, 42);

        let curY = 50;
        currentPositions.forEach((pos, idx) => {
          const playerId = assignments[pos.id];
          const player = players.find(p => p.id === playerId);

          doc.setFillColor(241, 245, 249);
          doc.rect(15, curY, 180, 14, 'F');
          doc.setDrawColor(203, 213, 225);
          doc.rect(15, curY, 180, 14, 'D');

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9);
          doc.setTextColor(30, 41, 59);
          doc.text(`${idx + 1}. [${pos.label}] ${pos.category}`, 20, curY + 9);

          if (player) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9.5);
            doc.setTextColor(2, 132, 199);
            doc.text(player.nombre, 80, curY + 9);

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8);
            doc.setTextColor(100, 116, 139);
            doc.text(`${player.equipo || 'Sin equipo'} | Val: ${player.recomendacion || 'S/E'}`, 140, curY + 9);
          } else {
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(8.5);
            doc.setTextColor(148, 163, 184);
            doc.text('Sin asignar', 80, curY + 9);
          }

          curY += 17;
        });
      }

      if (notes) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(30, 41, 59);
        doc.text('NOTAS Y OBSERVACIONES TÁCTICAS:', 15, 260);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(71, 85, 105);
        doc.text(notes.slice(0, 180), 15, 266);
      }

      doc.setTextColor(148, 163, 184);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.text(`Página 1 de 1 | Dirección Deportiva — ${campName} | Generado automáticamente.`, 15, 282);

      doc.save(`Campograma_${campName.replace(/\s+/g, '_')}.pdf`);
      showNotification(`Campograma '${campName}' exportado exitosamente en PDF`, 'success');
    } catch (err) {
      console.error(err);
      showNotification('Error al exportar PDF del campograma', 'error');
    }
  };

  // Filtered player list
  const filteredPlayers = players.filter(p => {
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery = !q ||
      p.nombre.toLowerCase().includes(q) ||
      p.posicion.toLowerCase().includes(q) ||
      p.equipo.toLowerCase().includes(q);

    const matchesTeam = teamFilter === 'All' || p.equipo === teamFilter;
    const matchesPosition = positionFilter === 'All' || p.posicion === positionFilter;

    return matchesQuery && matchesTeam && matchesPosition;
  });

  const getRecTag = (recName?: string) => {
    if (!recName) return null;
    const cleanRec = recName.toUpperCase();
    if (cleanRec === 'FIRMAR' || cleanRec === 'CONTRATAR') {
      return { text: 'FIRMAR', bg: 'bg-emerald-950/40 text-emerald-400 border-emerald-800/30' };
    }
    if (cleanRec === 'SEGUIR' || cleanRec === 'SEGUIMIENTO') {
      return { text: 'SEGUIR', bg: 'bg-blue-950/40 text-blue-400 border-blue-900/30' };
    }
    if (cleanRec === 'INTERESANTE' || cleanRec === 'EVALUAR') {
      return { text: 'EVALUAR', bg: 'bg-amber-950/40 text-amber-400 border-amber-900/30' };
    }
    if (cleanRec === 'POSIBLES SITUACIONES' || cleanRec === 'POSIBLES_SITUACIONES') {
      return { text: 'POSIBLES SIT.', bg: 'bg-purple-950/40 text-purple-300 border-purple-900/30' };
    }
    if (cleanRec === 'CATEGORIA SUPERIOR' || cleanRec === 'CATEGORÍA SUPERIOR' || cleanRec === 'CATEGORIA_SUPERIOR') {
      return { text: 'CAT. SUPERIOR', bg: 'bg-cyan-950/40 text-cyan-300 border-cyan-900/30' };
    }
    return null;
  };

  // Action: Create New Campograma
  const handleCreateNewCampograma = () => {
    if (!currentFolder) return;
    const title = newTitle.trim() || `Nuevo Campograma ${new Date().toLocaleDateString('es-ES')}`;
    const assignedSubFolder = (currentFolder === 'mensuales' || currentFolder === 'invierno' || currentFolder === 'verano') 
      ? (newSubFolder || currentSubFolder || '1rfef') 
      : undefined;
    const newCamp: CampogramaItem = {
      id: `c_${Date.now()}`,
      folderId: currentFolder,
      subFolderId: assignedSubFolder,
      monthFolderId: currentFolder === 'mensuales' ? (currentMonthFolder || 'septiembre') : undefined,
      nombre: title,
      fechaModificacion: new Date().toLocaleDateString('es-ES'),
      updatedAt: Date.now(),
      formation: newFormation,
      monthlyView: newMonthlyView,
      assignments: {},
      monthlyAssignments: {},
      notes: ''
    };
    setCampogramas(prev => [newCamp, ...prev]);
    setShowCreateModal(false);
    setNewTitle('');
    setActiveCampogramaId(newCamp.id);
    showNotification(`¡Campograma "${title}" creado exitosamente!`, 'success');
  };

  // Action: Duplicate Campograma
  const handleDuplicateCampograma = (e: React.MouseEvent, item: CampogramaItem) => {
    e.stopPropagation();
    const dup: CampogramaItem = {
      ...item,
      id: `c_${Date.now()}`,
      nombre: `${item.nombre} (Copia)`,
      fechaModificacion: new Date().toLocaleDateString('es-ES'),
      updatedAt: Date.now()
    };
    setCampogramas(prev => [dup, ...prev]);
    showNotification(`Campograma duplicado: ${dup.nombre}`, 'info');
  };

  // Action: Delete Campograma
  const handleDeleteCampograma = (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation();
    setCampogramaToDelete({ id, nombre: name });
  };

  const confirmDeleteCampograma = () => {
    if (!campogramaToDelete) return;
    const { id, nombre } = campogramaToDelete;

    // Record deletion permanently
    const currentDeleted = getLocalDeletedCampogramaIds();
    const updatedDeleted = Array.from(new Set([...currentDeleted, id]));
    saveLocalDeletedCampogramaIds(updatedDeleted);

    // Delete from Supabase scouting_campogramas
    dbDeleteCampograma(id).catch(() => {});

    // Filter state
    const cleanList = campogramas.filter(c => c.id !== id);
    setCampogramas(cleanList);
    localStorage.setItem('DEPARTAMENTO_SCOUTING_CAMPOGRAMAS_V2', JSON.stringify(cleanList));
    dbBulkUpsertCampogramas(cleanList).catch(() => {});

    if (activeCampogramaId === id) setActiveCampogramaId(null);
    showNotification(`Campograma "${nombre}" eliminado permanentemente en local y Supabase.`, 'info');
    setCampogramaToDelete(null);
  };

  // Action: Rename Campograma
  const handleSaveRename = () => {
    if (!editingCampograma) return;
    const cleanTitle = editTitleInput.trim() || editingCampograma.nombre;
    setCampogramas(prev => prev.map(item => {
      if (item.id === editingCampograma.id) {
        return {
          ...item,
          nombre: cleanTitle,
          fechaModificacion: new Date().toLocaleDateString('es-ES'),
          updatedAt: Date.now()
        };
      }
      return item;
    }));
    setEditingCampograma(null);
    showNotification('Nombre del campograma actualizado', 'success');
  };

  // Confirmation modal helper
  const renderConfirmationModal = () => (
    <ConfirmationModal
      isOpen={!!campogramaToDelete}
      onClose={() => setCampogramaToDelete(null)}
      onConfirm={confirmDeleteCampograma}
      title="Eliminar Campograma"
      message={`¿Estás seguro de que deseas eliminar permanentemente el campograma "${campogramaToDelete?.nombre}"? Esta acción no se puede deshacer.`}
      confirmText="Sí, Eliminar"
      cancelText="Cancelar"
      isDanger={true}
    />
  );

  // ==================== RENDER LEVEL 1: CARPETAS DASHBOARD ====================
  if (currentFolder === null) {
    return (
      <>
      <div className="space-y-6">
        {/* Top Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="w-10 h-10 rounded-full border border-slate-700/80 bg-slate-950 hover:bg-slate-900 text-blue-400 hover:text-blue-300 transition-all flex items-center justify-center shrink-0 shadow-md ring-1 ring-blue-500/20 hover:ring-blue-500/50 group active:scale-95 cursor-pointer mt-0.5"
                  title="Volver a la Página Inicial"
                >
                  <ArrowLeft className="w-5 h-5 stroke-[2.5] text-blue-400 group-hover:text-blue-300 group-hover:-translate-x-0.5 transition-transform" />
                </button>
              )}
              <div>
                <div className="flex items-center space-x-2 text-xs font-mono font-bold text-blue-400 uppercase tracking-widest mb-1">
                  <Folder className="w-4 h-4" />
                  <span>DIRECCIÓN DEPORTIVA • MÓDULO CAMPOGRAMA</span>
                </div>
                <h1 className="text-2xl font-black font-display text-white tracking-wide uppercase">
                  CAMPOGRAMAS
                </h1>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  Selecciona una carpeta para consultar, organizar y diseñar los campogramas posicionales, alineaciones de mercado e informes tácticos.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg text-center min-w-[90px]">
                <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Total Campogramas</span>
                <span className="text-base font-bold font-mono text-blue-400">{campogramas.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Folders List */}
        <div className="flex flex-col space-y-3.5">
          {FOLDERS.map((f) => {
            const Icon = f.icon;
            const itemsInFolder = campogramas.filter(c => c.folderId === f.id);
            return (
              <div
                key={f.id}
                onClick={() => setCurrentFolder(f.id)}
                className={`bg-gradient-to-r ${f.gradient} border ${f.borderColor} rounded-xl p-4 md:p-5 shadow-lg hover:shadow-xl hover:translate-x-1 transition-all duration-200 cursor-pointer group flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-14 h-14 rounded-xl bg-slate-950 border border-slate-700/80 flex items-center justify-center ${f.accentColor} shadow-inner group-hover:scale-105 transition-transform shrink-0`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex items-center flex-wrap gap-2.5">
                      <h3 className="text-lg md:text-xl font-bold font-display text-white group-hover:text-blue-300 transition-colors uppercase tracking-wide">
                        {f.title}
                      </h3>
                      <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full border ${f.badgeBg}`}>
                        {itemsInFolder.length} {itemsInFolder.length === 1 ? 'Campograma' : 'Campogramas'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end pt-3 md:pt-0 border-t md:border-t-0 border-slate-800/60 md:shrink-0 text-xs font-mono font-bold">
                  <div className={`px-4 py-2 rounded-lg bg-slate-950/60 border border-slate-800 group-hover:border-slate-700 ${f.accentColor} flex items-center space-x-2 transition-all`}>
                    <span>Entrar a carpeta</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {renderConfirmationModal()}
      </>
    );
  }

  // ==================== RENDER LEVEL 2: INSIDE A FOLDER (CAMPOGRAMAS LIST / SUBFOLDERS) ====================
  const folderInfo = FOLDERS.find(f => f.id === currentFolder)!;

  // Level 1.5: If in 'mensuales', 'invierno', or 'verano' folder and no subfolder is selected yet
  if ((currentFolder === 'mensuales' || currentFolder === 'invierno' || currentFolder === 'verano') && currentSubFolder === null && activeCampogramaId === null) {
    const Icon = folderInfo.icon;
    return (
      <>
      <div className="space-y-6">
        {/* Header Breadcrumbs & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => {
                setCurrentFolder(null);
                setCurrentSubFolder(null);
              }}
              className="w-10 h-10 rounded-full border border-slate-700/80 bg-slate-950 hover:bg-slate-900 text-blue-400 hover:text-blue-300 transition-all flex items-center justify-center shrink-0 shadow-md ring-1 ring-blue-500/20 hover:ring-blue-500/50 group active:scale-95 cursor-pointer"
              title="Volver a todas las carpetas"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.5] text-blue-400 group-hover:text-blue-300 group-hover:-translate-x-0.5 transition-transform" />
            </button>

            <div>
              <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-400 uppercase">
                <span>Carpetas</span>
                <span>/</span>
                <span className={folderInfo.accentColor}>{folderInfo.title}</span>
              </div>
              <h1 className="text-xl font-black font-display text-white uppercase tracking-wider flex items-center gap-2 mt-0.5">
                <Icon className={`w-5 h-5 ${folderInfo.accentColor}`} />
                <span>{folderInfo.title}</span>
              </h1>
            </div>
          </div>
        </div>

        {/* Subfolders List for 1ª RFEF and 2ª RFEF */}
        <div className="flex flex-col space-y-3.5">
          {SUBFOLDERS_RFEF.map((sf) => {
            const SfIcon = sf.icon;
            const itemsInSubFolder = campogramas.filter(c => c.folderId === currentFolder && (c.subFolderId || '1rfef') === sf.id);
            return (
              <div
                key={sf.id}
                onClick={() => {
                  setCurrentSubFolder(sf.id);
                  setNewSubFolder(sf.id);
                }}
                className={`bg-gradient-to-r ${sf.gradient} border ${sf.borderColor} rounded-xl p-4 md:p-5 shadow-lg hover:shadow-xl hover:translate-x-1 transition-all duration-200 cursor-pointer group flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden`}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 rounded-xl bg-slate-950 border border-slate-700/80 p-1.5 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform shrink-0 overflow-hidden">
                    {sf.logoImg ? (
                      <img src={sf.logoImg} alt={sf.title} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                    ) : (
                      <SfIcon className={`w-7 h-7 ${sf.accentColor}`} />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center flex-wrap gap-2.5">
                      <h3 className="text-lg md:text-xl font-bold font-display text-white group-hover:text-blue-300 transition-colors uppercase tracking-wide">
                        {sf.title}
                      </h3>
                      <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full border ${sf.badgeBg}`}>
                        {itemsInSubFolder.length} {itemsInSubFolder.length === 1 ? 'Campograma' : 'Campogramas'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end pt-3 md:pt-0 border-t md:border-t-0 border-slate-800/60 md:shrink-0 text-xs font-mono font-bold">
                  <div className={`px-4 py-2 rounded-lg bg-slate-950/60 border border-slate-800 group-hover:border-slate-700 ${sf.accentColor} flex items-center space-x-2 transition-all`}>
                    <span>Entrar en {sf.shortTitle}</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {renderConfirmationModal()}
      </>
    );
  }

  // Level 1.75: If in 'mensuales' folder, a subfolder (1rfef / 2rfef) is selected, but no month folder is selected yet
  if (currentFolder === 'mensuales' && currentSubFolder !== null && currentMonthFolder === null && activeCampogramaId === null) {
    const currentSubFolderObj = SUBFOLDERS_RFEF.find(s => s.id === currentSubFolder)!;
    return (
      <>
      <div className="space-y-6">
        {/* Header Breadcrumbs & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => {
                setCurrentSubFolder(null);
              }}
              className="w-10 h-10 rounded-full border border-slate-700/80 bg-slate-950 hover:bg-slate-900 text-blue-400 hover:text-blue-300 transition-all flex items-center justify-center shrink-0 shadow-md ring-1 ring-blue-500/20 hover:ring-blue-500/50 group active:scale-95 cursor-pointer"
              title="Volver a Categorías Mensuales"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.5] text-blue-400 group-hover:text-blue-300 group-hover:-translate-x-0.5 transition-transform" />
            </button>

            <div>
              <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-400 uppercase">
                <span>Carpetas</span>
                <span>/</span>
                <span>{folderInfo.title}</span>
                <span>/</span>
                <span className={currentSubFolderObj.accentColor}>{currentSubFolderObj.title}</span>
              </div>
              <h1 className="text-xl font-black font-display text-white uppercase tracking-wider flex items-center gap-2 mt-0.5">
                {currentSubFolderObj.logoImg ? (
                  <img src={currentSubFolderObj.logoImg} alt={currentSubFolderObj.title} className="w-8 h-8 object-contain rounded-lg border border-slate-700 bg-slate-950 p-0.5 shadow-md shrink-0" referrerPolicy="no-referrer" />
                ) : (
                  <Shield className={`w-5 h-5 ${currentSubFolderObj.accentColor}`} />
                )}
                <span>Carpetas Mensuales • {currentSubFolderObj.shortTitle}</span>
              </h1>
            </div>
          </div>
        </div>

        {/* Month Folders List for 1ª RFEF or 2ª RFEF */}
        <div className="flex flex-col space-y-3.5">
          {MONTH_FOLDERS.map((mf) => {
            const itemsInMonthFolder = campogramas.filter(c => 
              c.folderId === 'mensuales' && 
              (c.subFolderId || '1rfef') === currentSubFolder && 
              (c.monthFolderId || 'septiembre') === mf.id
            );
            return (
              <div
                key={mf.id}
                onClick={() => {
                  setCurrentMonthFolder(mf.id);
                }}
                className={`bg-gradient-to-r ${mf.gradient} border ${mf.borderColor} rounded-xl p-4 md:p-5 shadow-lg hover:shadow-xl hover:translate-x-1 transition-all duration-200 cursor-pointer group flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-xl bg-slate-950/90 border border-slate-800 flex items-center justify-center ${mf.accentColor} group-hover:scale-105 transition-transform shrink-0 shadow-inner`}>
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center flex-wrap gap-2.5">
                      <h3 className="text-lg md:text-xl font-bold font-display text-white group-hover:text-amber-300 transition-colors uppercase tracking-wide">
                        Carpeta {mf.title}
                      </h3>
                      <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full border ${mf.badgeBg}`}>
                        {itemsInMonthFolder.length} {itemsInMonthFolder.length === 1 ? 'Campograma' : 'Campogramas'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end pt-3 md:pt-0 border-t md:border-t-0 border-slate-800/60 md:shrink-0 text-xs font-mono font-bold">
                  <div className={`px-4 py-2 rounded-lg bg-slate-950/60 border border-slate-800 group-hover:border-slate-700 ${mf.accentColor} flex items-center space-x-2 transition-all`}>
                    <span>Entrar en Carpeta {mf.shortTitle}</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {renderConfirmationModal()}
      </>
    );
  }

  // Level 2: List of Campogramas inside current folder or subfolder
  const currentSubFolderObj = (currentFolder === 'mensuales' || currentFolder === 'invierno' || currentFolder === 'verano')
    ? SUBFOLDERS_RFEF.find(s => s.id === (currentSubFolder || '1rfef'))
    : null;

  const currentMonthFolderObj = currentMonthFolder 
    ? MONTH_FOLDERS.find(m => m.id === currentMonthFolder)
    : null;

  const folderItems = campogramas
    .filter(c => {
      if (c.folderId !== currentFolder) return false;
      if (currentFolder === 'mensuales') {
        if ((c.subFolderId || '1rfef') !== (currentSubFolder || '1rfef')) return false;
        return (c.monthFolderId || 'septiembre') === (currentMonthFolder || 'septiembre');
      }
      if (currentFolder === 'invierno' || currentFolder === 'verano') {
        return (c.subFolderId || '1rfef') === (currentSubFolder || '1rfef');
      }
      return true;
    })
    .sort((a, b) => {
      const getGroupRank = (item: CampogramaItem): number => {
        const text = `${item.nombre} ${item.id}`.toUpperCase();
        if (/\bGRUPO\s+I\b|\bGRUPO\s+1\b|_G1\b/i.test(text)) return 1;
        if (/\bGRUPO\s+II\b|\bGRUPO\s+2\b|_G2\b/i.test(text)) return 2;
        if (/\bGRUPO\s+III\b|\bGRUPO\s+3\b|_G3\b/i.test(text)) return 3;
        if (/\bGRUPO\s+IV\b|\bGRUPO\s+4\b|_G4\b/i.test(text)) return 4;
        if (/\bGRUPO\s+V\b|\bGRUPO\s+5\b|_G5\b/i.test(text)) return 5;
        return 999;
      };

      const rankA = getGroupRank(a);
      const rankB = getGroupRank(b);

      if (rankA !== rankB) {
        return rankA - rankB;
      }

      return (a.nombre || '').localeCompare(b.nombre || '', 'es', { numeric: true, sensitivity: 'base' });
    });

  if (activeCampogramaId === null) {
    const Icon = folderInfo.icon;
    return (
      <>
      <div className="space-y-6">
        {/* Header Breadcrumbs & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => {
                if (currentFolder === 'mensuales') {
                  setCurrentMonthFolder(null);
                } else {
                  setCurrentSubFolder(null);
                }
              }}
              className="w-10 h-10 rounded-full border border-slate-700/80 bg-slate-950 hover:bg-slate-900 text-blue-400 hover:text-blue-300 transition-all flex items-center justify-center shrink-0 shadow-md ring-1 ring-blue-500/20 hover:ring-blue-500/50 group active:scale-95 cursor-pointer"
              title={currentFolder === 'mensuales' ? 'Volver a Carpetas de Meses' : 'Volver a Categorías RFEF'}
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.5] text-blue-400 group-hover:text-blue-300 group-hover:-translate-x-0.5 transition-transform" />
            </button>

            <div>
              <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-400 uppercase">
                <span>Carpetas</span>
                <span>/</span>
                <span>{folderInfo.title}</span>
                {currentSubFolderObj && (
                  <>
                    <span>/</span>
                    <span>{currentSubFolderObj.title}</span>
                  </>
                )}
                {currentMonthFolderObj && (
                  <>
                    <span>/</span>
                    <span className="text-amber-400 font-bold">Carpeta {currentMonthFolderObj.title}</span>
                  </>
                )}
              </div>
              <h1 className="text-xl font-black font-display text-white uppercase tracking-wider flex items-center gap-2 mt-0.5">
                {currentSubFolderObj ? (
                  <>
                    {currentSubFolderObj.logoImg ? (
                      <img src={currentSubFolderObj.logoImg} alt={currentSubFolderObj.title} className="w-8 h-8 object-contain rounded-lg border border-slate-700 bg-slate-950 p-0.5 shadow-md shrink-0" referrerPolicy="no-referrer" />
                    ) : (
                      <Shield className={`w-5 h-5 ${currentSubFolderObj.accentColor}`} />
                    )}
                    <span>{currentSubFolderObj.title} {currentMonthFolderObj ? `• CARPETA ${currentMonthFolderObj.title}` : `• ${folderInfo.title}`}</span>
                  </>
                ) : (
                  <>
                    <Icon className={`w-5 h-5 ${folderInfo.accentColor}`} />
                    <span>{folderInfo.title}</span>
                  </>
                )}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const defaultPrefix = currentSubFolderObj ? currentSubFolderObj.shortTitle : folderInfo.shortTitle;
                setNewTitle(`${defaultPrefix} - ${new Date().toLocaleDateString('es-ES')}`);
                if (currentSubFolder) setNewSubFolder(currentSubFolder);
                setShowCreateModal(true);
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-mono font-bold text-xs uppercase tracking-wider flex items-center space-x-2 shadow-lg shadow-blue-600/20 transition-all shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Campograma</span>
            </button>
          </div>
        </div>

        {/* Campogramas List inside this Folder */}
        <div className="flex flex-col space-y-3">
          {folderItems.map(item => {
            const placedCount = item.monthlyView 
              ? Object.values(item.monthlyAssignments || {}).reduce<number>((acc, curr) => acc + ((curr as string[])?.length || 0), 0)
              : Object.values(item.assignments || {}).filter(Boolean).length;

            const itemSubFolder = (item.folderId === 'mensuales' || item.folderId === 'invierno' || item.folderId === 'verano') 
              ? SUBFOLDERS_RFEF.find(s => s.id === (item.subFolderId || '1rfef'))
              : null;

            return (
              <div
                key={item.id}
                onClick={() => setActiveCampogramaId(item.id)}
                className="bg-slate-900 border border-slate-800 hover:border-blue-500/50 rounded-xl p-4 md:p-5 shadow-lg hover:shadow-xl hover:translate-x-1 transition-all duration-200 cursor-pointer group flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden"
              >
                <div className="flex items-start md:items-center space-x-3.5 min-w-0 flex-1">
                  {itemSubFolder?.logoImg ? (
                    <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-700/80 p-1 flex items-center justify-center shadow-inner shrink-0 group-hover:scale-105 transition-transform overflow-hidden">
                      <img src={itemSubFolder.logoImg} alt={itemSubFolder.title} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-blue-400 shrink-0 group-hover:scale-105 transition-transform">
                      <Shield className="w-6 h-6" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center flex-wrap gap-2 mb-1">
                      <span className="text-[10px] font-mono font-black uppercase bg-blue-950/80 text-blue-400 border border-blue-900/40 px-2 py-0.5 rounded">
                        SISTEMA {item.formation}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 font-medium">
                        {item.fechaModificacion}
                      </span>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border flex items-center gap-1 ${
                        item.monthlyView ? 'bg-indigo-950/40 text-indigo-300 border-indigo-900/40' : 'bg-emerald-950/50 text-emerald-300 border-emerald-900/40'
                      }`}>
                        <span>{item.monthlyView ? '📅' : '🌐'}</span>
                        <span>{item.monthlyView ? 'Posicional (5xPuesto)' : 'Alineación Standard 11'}</span>
                      </span>
                      <span className="text-[10px] font-mono font-bold bg-slate-950 text-slate-300 border border-slate-800 px-2 py-0.5 rounded">
                        {placedCount} {placedCount === 1 ? 'jugador' : 'jugadores'}
                      </span>
                    </div>

                    <h3 className="text-base md:text-lg font-black text-white group-hover:text-blue-300 transition-colors uppercase tracking-wide">
                      {item.nombre}
                    </h3>
                    {item.descripcion && item.folderId !== 'mensuales' && (
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1 leading-relaxed">
                        {item.descripcion}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions and Button */}
                <div className="flex items-center justify-between md:justify-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800/80 shrink-0">
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedItemForSql(item);
                        if (item.monthFolderId === 'enero' || item.id.includes('enero')) {
                          setActiveSqlTab('enero_2027');
                        } else if (item.monthFolderId === 'febrero' || item.id.includes('febrero')) {
                          setActiveSqlTab('febrero_2027');
                        } else if (item.monthFolderId === 'marzo' || item.id.includes('marzo')) {
                          setActiveSqlTab('marzo_2027');
                        } else if (item.monthFolderId === 'abril' || item.id.includes('abril')) {
                          setActiveSqlTab('abril_2027');
                        } else if (item.monthFolderId === 'mayo' || item.id.includes('mayo')) {
                          setActiveSqlTab('mayo_2027');
                        } else if (item.monthFolderId === 'diciembre' || item.id.includes('diciembre')) {
                          setActiveSqlTab('diciembre');
                        } else if (item.monthFolderId === 'noviembre' || item.id.includes('noviembre')) {
                          setActiveSqlTab('noviembre');
                        } else if (item.monthFolderId === 'octubre' || item.id.includes('octubre')) {
                          setActiveSqlTab('octubre');
                        } else if (item.monthFolderId === 'septiembre' || item.id.includes('septiembre')) {
                          setActiveSqlTab('septiembre');
                        } else {
                          setActiveSqlTab('2rfef_g1');
                        }
                        setShowSqlModal(true);
                      }}
                      className="p-2 hover:bg-emerald-950/80 text-emerald-400 hover:text-emerald-300 rounded-lg border border-slate-800 hover:border-emerald-700/50 bg-slate-950 transition-colors"
                      title={`Vincular / Ver SQL en Supabase para "${item.nombre}"`}
                    >
                      <Database className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleDuplicateCampograma(e, item)}
                      className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg border border-slate-800 bg-slate-950 transition-colors"
                      title="Duplicar campograma"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingCampograma(item);
                        setEditTitleInput(item.nombre);
                      }}
                      className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg border border-slate-800 bg-slate-950 transition-colors"
                      title="Cambiar nombre"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteCampograma(e, item.id, item.nombre)}
                      className="p-2 hover:bg-red-950 text-slate-400 hover:text-red-400 rounded-lg border border-slate-800 bg-slate-950 transition-colors"
                      title="Eliminar campograma"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="px-4 py-2 rounded-lg bg-blue-600/15 border border-blue-500/30 group-hover:bg-blue-600/25 group-hover:border-blue-500/60 text-cyan-400 group-hover:text-cyan-300 flex items-center space-x-1.5 transition-all text-xs font-mono font-bold">
                    <span>Abrir / Editar</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}

          {folderItems.length === 0 && (
            <div className="col-span-full py-12 text-center bg-slate-900 border border-slate-850 rounded-xl p-8">
              <Folder className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-300 uppercase">No hay campogramas en esta carpeta</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">Crea tu primer campograma para empezar la planificación táctica.</p>
              <button
                onClick={() => {
                  const defaultPrefix = currentSubFolderObj ? currentSubFolderObj.shortTitle : folderInfo.shortTitle;
                  setNewTitle(`${defaultPrefix} - ${new Date().toLocaleDateString('es-ES')}`);
                  if (currentSubFolder) setNewSubFolder(currentSubFolder);
                  setShowCreateModal(true);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-mono font-bold text-xs uppercase"
              >
                Crear Primer Campograma
              </button>
            </div>
          )}
        </div>

        {/* Modal: Create New Campograma */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold font-display uppercase tracking-wide text-white">
                  Crear Nuevo Campograma
                </h3>
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {(currentFolder === 'mensuales' || currentFolder === 'invierno' || currentFolder === 'verano') && (
                <div>
                  <label className="text-xs font-mono font-bold text-slate-300 uppercase block mb-1">
                    Carpeta / Categoría
                  </label>
                  <select
                    value={newSubFolder}
                    onChange={(e) => setNewSubFolder(e.target.value as CampogramaSubFolderId)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-blue-400 font-bold focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="1rfef">CAMPOGRAMA PRIMERA RFEF</option>
                    <option value="2rfef">CAMPOGRAMA SEGUNDA RFEF</option>
                  </select>
                </div>
              )}

              <div>
                <label className="text-xs font-mono font-bold text-slate-300 uppercase block mb-1">
                  Nombre del Campograma
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ej: Campograma Febrero 2026"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-mono font-bold text-slate-300 uppercase block mb-1">
                  Sistema Táctico Inicial
                </label>
                <select
                  value={newFormation}
                  onChange={(e) => setNewFormation(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-blue-400 font-bold focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="4-4-2">4-4-2 STANDARD</option>
                  <option value="4-3-3">4-3-3 ATTACK</option>
                  <option value="4-2-3-1">4-2-3-1 MODERN</option>
                  <option value="3-5-2">3-5-2 POSITIONAL</option>
                  <option value="5-4-1">5-4-1 DEFENSIVE</option>
                  <option value="4-1-4-1">4-1-4-1 CONTROL</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-mono font-bold text-slate-300 uppercase block mb-1">
                  Modo de Campograma
                </label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setNewMonthlyView(true)}
                    className={`p-2.5 rounded-lg border text-left font-mono text-xs transition-all ${
                      newMonthlyView ? 'bg-blue-600 border-blue-500 text-white font-bold' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="block font-bold">📅 Posicional</span>
                    <span className="text-[10px] opacity-80 block mt-0.5">Hasta 5 por posición</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewMonthlyView(false)}
                    className={`p-2.5 rounded-lg border text-left font-mono text-xs transition-all ${
                      !newMonthlyView ? 'bg-blue-600 border-blue-500 text-white font-bold' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="block font-bold">⚽ Alineación 11</span>
                    <span className="text-[10px] opacity-80 block mt-0.5">Un jugador por puesto</span>
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-mono text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleCreateNewCampograma}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-mono font-bold text-xs uppercase"
                >
                  Crear y Editar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Rename Campograma */}
        {editingCampograma && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-sm w-full p-5 shadow-2xl space-y-4">
              <h3 className="text-sm font-bold font-display uppercase tracking-wide text-white border-b border-slate-800 pb-2">
                Cambiar Nombre del Campograma
              </h3>
              <input
                type="text"
                value={editTitleInput}
                onChange={(e) => setEditTitleInput(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={() => setEditingCampograma(null)}
                  className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs font-mono text-slate-400"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveRename}
                  className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs font-mono font-bold uppercase"
                >
                  Guardar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      {renderConfirmationModal()}
      </>
    );
  }

  // ==================== RENDER LEVEL 3: EDITING CAMPOGRAMA ON SOCCER PITCH ====================
  return (
    <>
    <div className="space-y-4">
      {/* Top Header Navigation bar */}
      <div className="bg-slate-900 border border-slate-800 px-4 py-3 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => setActiveCampogramaId(null)}
            className="w-10 h-10 rounded-full border border-slate-700/80 bg-slate-950 hover:bg-slate-900 text-blue-400 hover:text-blue-300 transition-all flex items-center justify-center shrink-0 shadow-md ring-1 ring-blue-500/20 hover:ring-blue-500/50 group active:scale-95 cursor-pointer"
            title={`Volver a ${currentSubFolderObj ? currentSubFolderObj.shortTitle : folderInfo.shortTitle}`}
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5] text-blue-400 group-hover:text-blue-300 group-hover:-translate-x-0.5 transition-transform" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center space-x-1.5 text-[10px] font-mono text-slate-400 uppercase truncate">
              <span>{folderInfo.title}</span>
              {currentSubFolderObj && (
                <>
                  <span>/</span>
                  <span>{currentSubFolderObj.shortTitle}</span>
                </>
              )}
              <span>/</span>
              <span className="text-blue-400 font-bold">{activeCamp?.nombre}</span>
            </div>
            <div className="flex items-center space-x-2">
              {currentSubFolderObj?.logoImg && (
                <img 
                  src={currentSubFolderObj.logoImg} 
                  alt={currentSubFolderObj.title} 
                  className="w-7 h-7 object-contain rounded-md border border-slate-700 bg-slate-950 p-0.5 shadow-md shrink-0" 
                  referrerPolicy="no-referrer"
                />
              )}
              <h1 className="text-base font-bold font-display text-white uppercase tracking-wider truncate">
                {activeCamp?.nombre}
              </h1>
              <button
                onClick={() => {
                  if (activeCamp) {
                    setEditingCampograma(activeCamp);
                    setEditTitleInput(activeCamp.nombre);
                  }
                }}
                className="text-slate-500 hover:text-blue-400 p-1 transition-colors"
                title="Renombrar campograma"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => {
                  if (activeCamp) {
                    handleDeleteCampograma(e, activeCamp.id, activeCamp.nombre);
                  }
                }}
                className="text-slate-500 hover:text-red-400 hover:bg-red-950/40 p-1 rounded transition-colors"
                title="Eliminar este campograma"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs font-mono">
          <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-900/40 px-2 py-0.5 rounded flex items-center gap-1">
            <Check className="w-3 h-3" /> Guardado
          </span>
        </div>
      </div>

      {/* Main Pitch Workspace */}
      <div id="tactical-board-section" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch h-full">
        {/* LEFT SIDEBAR: Available Players */}
        <div 
          className={`lg:col-span-4 bg-slate-900 border rounded-lg p-4 flex flex-col h-[880px] min-h-[800px] shadow-lg relative transition-all duration-300 ${
            draggingSourcePos ? 'border-red-500/45 ring-1 ring-red-550/15' : 'border-slate-850'
          }`}
          onDragOver={handleDragOver}
          onDrop={handleRemoveDrop}
        >
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <h3 className="text-sm font-bold font-display tracking-wider text-slate-200 uppercase flex items-center space-x-2">
                <Users className="w-4 h-4 text-blue-400" />
                <span>Plantilla Ojeada</span>
              </h3>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowQuickAddPlayerModal(true)}
                  className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-[10px] font-mono font-bold flex items-center gap-1 shadow transition-all cursor-pointer"
                  title="Añadir un nuevo jugador a Supabase y la plantilla"
                >
                  <UserPlus className="w-3 h-3" />
                  <span>+ Nuevo</span>
                </button>
                <span className="text-[10px] bg-slate-950 px-2 py-0.5 border border-slate-800 rounded-full font-mono text-slate-400">
                  {players.length} Total
                </span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight mb-3">
              Arrastra un jugador hacia un círculo del campo o pulsa el círculo para elegirlo directamente.
            </p>

            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Buscar en cartera..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 rounded border border-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-200 placeholder-slate-500 transition-all font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <select
                value={teamFilter}
                onChange={(e) => setTeamFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-[10px] text-slate-300 py-1 px-2 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono truncate"
              >
                <option value="All">Todos los Equipos</option>
                {Array.from(new Set(players.map(p => p.equipo).filter(Boolean))).sort().map(team => (
                  <option key={team} value={team}>{team}</option>
                ))}
              </select>

              <select
                value={positionFilter}
                onChange={(e) => setPositionFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-[10px] text-slate-300 py-1 px-2 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
              >
                <option value="All">Todas Posiciones</option>
                {Array.from(new Set(players.map(p => p.posicion).filter(Boolean))).sort().map(pos => (
                  <option key={pos} value={pos}>{pos}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Player List */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
            {filteredPlayers.map((player) => {
              const isAssigned = Object.values(assignments).includes(player.id);
              const isAssignedAnywhereInMonthly = Object.values(monthlyAssignments).some(list => (list as string[])?.includes(player.id));

              return (
                <div
                  key={player.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, player.id)}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    if (onOpenPlayerReport) {
                      onOpenPlayerReport(player);
                    }
                  }}
                  title={`Doble clic para abrir el informe de ${player.nombre}`}
                  onClick={() => {
                    if (monthlyView) {
                      if (selectedSlot) {
                        appendPlayerToMonthly(selectedSlot, player);
                        setSelectedSlot(null);
                      } else {
                        showNotification('Pulsa en una posición del campo para añadir este jugador', 'info');
                      }
                    } else {
                      if (!isAssigned) {
                        if (selectedSlot) {
                          handleAssignPlayer(selectedSlot, player);
                          setSelectedSlot(null);
                        } else {
                          showNotification('Pulsa en una posición vacía del campo para colocar a este jugador', 'info');
                        }
                      } else {
                        const foundSlot = Object.keys(assignments).find(k => assignments[k] === player.id);
                        if (foundSlot) {
                          handleAssignPlayer(foundSlot, null);
                        }
                      }
                    }
                  }}
                  className={`p-2.5 rounded border text-left flex items-center justify-between transition-all select-none cursor-pointer group ${
                    isAssigned
                      ? 'bg-blue-950/20 border-blue-900/60 shadow-inner'
                      : 'bg-slate-950 hover:bg-slate-850/70 border-slate-800 hover:border-slate-700 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className="relative shrink-0">
                      {player.fotoUrl ? (
                        <img src={player.fotoUrl} alt={player.nombre} referrerPolicy="no-referrer" className="w-8 h-8 rounded-full object-cover border border-slate-750" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold font-mono text-[11px] text-blue-400 uppercase">
                          {player.nombre.slice(0, 2)}
                        </div>
                      )}
                      {player.escudoUrl && (
                        <img 
                          src={player.escudoUrl} 
                          alt="Escudo" 
                          referrerPolicy="no-referrer" 
                          className="w-4 h-4 rounded-full object-contain absolute -bottom-1 -right-1 bg-slate-950 p-[1px] border border-slate-800" 
                        />
                      )}
                    </div>
                    
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1.5">
                        <p className="text-xs font-bold text-slate-100 truncate leading-tight group-hover:text-blue-300 transition-colors">{player.nombre}</p>
                        <FileText className="w-3 h-3 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" title="Doble clic para ver informe" />
                      </div>
                      <p className="text-[9px] font-mono text-slate-400 mt-0.5 truncate uppercase">
                        {player.posicion} • {player.equipo || 'Sin Equipo'}
                      </p>
                      <div className="flex items-center space-x-1.5 mt-1">
                        {player.lateralidad && (
                          <span className="text-[8px] font-mono font-extrabold px-1 py-0.2 bg-slate-900 border border-slate-800 text-blue-400 rounded-xs uppercase">
                            {player.lateralidad.slice(0, 3)}
                          </span>
                        )}
                        {getRecTag(player.recomendacion) && (
                          <span className={`text-[8px] font-mono font-bold px-1 rounded-xs border ${getRecTag(player.recomendacion)!.bg}`}>
                            {getRecTag(player.recomendacion)!.text}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-end space-y-1 pl-2 font-mono">
                    {isAssigned ? (
                      <span className="text-[8px] uppercase tracking-wider text-blue-400 font-bold bg-blue-950/40 border border-blue-900/40 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        <UserCheck className="w-2.5 h-2.5" /> COLOCADO
                      </span>
                    ) : isAssignedAnywhereInMonthly ? (
                      <span className="text-[8px] uppercase tracking-wider text-emerald-400 font-bold bg-emerald-950/20 border border-emerald-900/40 px-1.5 py-0.5 rounded">
                        ALINEADO
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500 group-hover:text-slate-300">:::</span>
                    )}
                  </div>
                </div>
              );
            })}

            {filteredPlayers.length === 0 && (
              <div className="py-12 text-center text-slate-500 italic text-xs font-mono">
                Ningún jugador coincide en cartera.
              </div>
            )}
          </div>
        </div>

        {/* RIGHT WORKSPACE: Soccer Pitch Canvas */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-850 rounded-lg p-5 flex flex-col h-[880px] min-h-[800px] shadow-lg justify-between relative overflow-hidden">
          {/* Header Actions */}
          <div className="flex flex-col xl:flex-row items-center justify-between border-b border-slate-800 pb-3 gap-2.5 z-10">
            <div>
              <h2 className="text-sm font-black font-display text-white tracking-widest uppercase flex items-center gap-2">
                <span className="text-blue-500">⚙️</span> {monthlyView ? "CAMPOGRAMA POSICIONAL (HASTA 5 POR PUESTO)" : "CAMPOGRAMA COMPLETO DE ALINEACIÓN 11"}
              </h2>
              <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">
                {monthlyView ? "AÑADE Y ORGANIZA CANDIDATOS POR CADA PUESTO TÁCTICO" : "Configura el 11 titular y esquema en el terreno de juego"}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 w-full xl:w-auto">
              {/* Toggle Monthly Mode */}
              <button
                type="button"
                onClick={() => {
                  const nextVal = !monthlyView;
                  handleMonthlyViewToggle(nextVal);
                  setSelectedSlot(null);
                  showNotification(
                    nextVal 
                      ? "Activado Campograma Posicional. Hasta 5 nombres por puesto." 
                      : "Activado Campograma de Alineación 11 standard.", 
                    "info"
                  );
                }}
                className={`px-3 py-1.5 border text-[10px] font-mono font-black rounded-lg flex items-center space-x-1.5 transition-all outline-none cursor-pointer ${
                  monthlyView 
                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/25 font-bold' 
                    : 'bg-slate-950 hover:bg-slate-850 border-slate-800 hover:border-slate-700 text-blue-400 font-extrabold'
                }`}
              >
                <span>📅 MODO POSICIONAL (5xPUESTO)</span>
              </button>

              {/* System Dropdown */}
              <div className="bg-slate-950 p-1 rounded-lg border border-slate-850 flex items-center text-xs font-mono">
                <span className="text-slate-500 px-1.5 font-bold uppercase text-[8.5px]">SISTEMA:</span>
                <select
                  value={formation}
                  onChange={(e) => handleFormationChange(e.target.value as any)}
                  className="bg-slate-900 border border-slate-800 text-blue-400 font-extrabold uppercase py-0.5 px-2 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 tracking-wider cursor-pointer text-[10px]"
                >
                  <option value="4-4-2">4-4-2 STANDARD</option>
                  <option value="4-3-3">4-3-3 ATTACK</option>
                  <option value="4-2-3-1">4-2-3-1 MODERN</option>
                  <option value="3-5-2">3-5-2 POSITIONAL</option>
                  <option value="5-4-1">5-4-1 DEFENSIVE</option>
                  <option value="4-1-4-1">4-1-4-1 CONTROL</option>
                </select>
              </div>

              {/* Export PDF */}
              <button
                type="button"
                onClick={handleExportPDF}
                className="px-2.5 py-1.5 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800/80 text-emerald-400 text-[10px] font-mono font-bold rounded-lg flex items-center space-x-1 transition-all"
                title="Exportar en PDF"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>

              {/* Clear */}
              <button
                type="button"
                onClick={handleClearPitch}
                className={`px-2.5 py-1.5 border text-[10px] font-mono font-bold rounded-lg flex items-center space-x-1 transition-all ${
                  showClearConfirm
                    ? 'bg-red-600 text-white border-red-500 font-extrabold animate-pulse'
                    : 'bg-slate-950 hover:bg-slate-850 border-slate-800 text-slate-400 hover:text-red-400'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{showClearConfirm ? "¿CONFIRMAR VACIAR?" : "VACIAR"}</span>
              </button>
            </div>
          </div>

          {/* FIELD CANVAS */}
          <div className="flex-1 my-3 bg-gradient-to-b from-emerald-950/90 via-emerald-900/80 to-emerald-950/90 border-2 border-emerald-800/60 rounded-xl relative overflow-hidden shadow-2xl flex items-center justify-center select-none">
            {/* Pitch Markings */}
            <div className="absolute inset-2 border border-emerald-500/25 pointer-events-none"></div>
            <div className="absolute top-1/2 left-0 right-0 h-px bg-emerald-500/25 -translate-y-1/2 pointer-events-none"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-emerald-500/25 rounded-full pointer-events-none"></div>
            
            {/* Top Penalty Area */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-[45%] h-[18%] border-b border-x border-emerald-500/25 pointer-events-none"></div>
            {/* Bottom Penalty Area */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[45%] h-[18%] border-t border-x border-emerald-500/25 pointer-events-none"></div>

            {/* League Badge Watermark */}
            {currentSubFolderObj?.logoImg && (
              <div className="absolute top-3 right-3 z-10 flex items-center space-x-2 bg-slate-950/85 backdrop-blur-md border border-emerald-500/40 px-3 py-1.5 rounded-lg shadow-2xl pointer-events-none">
                <img src={currentSubFolderObj.logoImg} alt={currentSubFolderObj.title} className="w-6 h-6 object-contain rounded-md border border-emerald-500/50 bg-slate-950 p-0.5" referrerPolicy="no-referrer" />
                <span className="text-[10px] font-mono font-black text-emerald-300 uppercase tracking-widest">{currentSubFolderObj.shortTitle}</span>
              </div>
            )}

            {/* Positions overlay */}
            <div className="absolute inset-0 z-20">
              {currentPositions.map((pos) => {
                const isSelected = selectedSlot === pos.id;

                if (monthlyView) {
                  const assignedPlayerIds = monthlyAssignments[pos.id] || [];
                  return (
                    <div
                      key={pos.id}
                      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                      onClick={() => setSelectedSlot(isSelected ? null : pos.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDropOnPosition(e, pos.id)}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-200 z-30 cursor-pointer group ${
                        isSelected ? 'scale-105 ring-2 ring-blue-400 rounded-lg p-1 bg-slate-950/90' : ''
                      }`}
                    >
                      <div className="bg-slate-950/90 border border-slate-750/90 rounded-lg p-2 min-w-[130px] max-w-[155px] shadow-2xl backdrop-blur-md">
                        <div className="flex items-center justify-between border-b border-slate-800/80 pb-1 mb-1">
                          <span className="text-[9px] font-mono font-black text-blue-400 uppercase tracking-widest">
                            {pos.label}
                          </span>
                          <span className="text-[8px] font-mono text-slate-400">
                            ({assignedPlayerIds.length}/5)
                          </span>
                        </div>

                        <div className="space-y-1 min-h-[40px]">
                          {assignedPlayerIds.map((pid, idx) => {
                            const p = players.find(player => player.id === pid);
                            if (!p) return null;
                            return (
                              <div
                                key={pid}
                                onDoubleClick={(e) => {
                                  e.stopPropagation();
                                  if (onOpenPlayerReport) {
                                    onOpenPlayerReport(p);
                                  }
                                }}
                                title={`Doble clic para ver el informe de scouting de ${p.nombre}`}
                                className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded px-1.5 py-0.5 text-[9px] font-bold text-white group/item hover:border-blue-500/60 hover:bg-slate-850 cursor-pointer select-none transition-colors"
                              >
                                <div className="min-w-0 flex-1 pr-1">
                                  <div className="truncate text-white font-bold leading-tight flex items-center gap-1">
                                    <span>{idx + 1}. {p.nombre.split(' ')[0]}</span>
                                    <FileText className="w-2.5 h-2.5 text-blue-400 opacity-0 group-hover/item:opacity-100 transition-opacity shrink-0" title="Ver informe" />
                                  </div>
                                  <div className="truncate text-[7.5px] font-normal text-slate-400 leading-none">
                                    {p.equipo || 'Sin Equipo'}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removePlayerFromMonthly(pos.id, pid);
                                  }}
                                  className="text-slate-500 hover:text-red-400 font-extrabold text-[8px] shrink-0 ml-1 p-0.5"
                                  title="Quitar jugador de esta posición"
                                >
                                  ✕
                                </button>
                              </div>
                            );
                          })}

                          {assignedPlayerIds.length === 0 && (
                            <div className="text-[8px] text-slate-500 font-mono italic text-center py-2">
                              Vacante (+ Añadir)
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }

                // Standard 11 Lineup Mode
                const assignedPlayerId = assignments[pos.id];
                const player = players.find(p => p.id === assignedPlayerId);

                return (
                  <div
                    key={pos.id}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    onClick={() => setSelectedSlot(isSelected ? null : pos.id)}
                    onDoubleClick={(e) => {
                      if (player && onOpenPlayerReport) {
                        e.stopPropagation();
                        onOpenPlayerReport(player);
                      }
                    }}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDropOnPosition(e, pos.id)}
                    title={player ? `Doble clic para ver el informe de ${player.nombre}` : `Posición ${pos.label}`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-200 z-30 cursor-pointer group"
                  >
                    <div
                      draggable={!!player}
                      onDragStart={(e) => player && handlePitchPositionDragStart(e, pos.id, player.id)}
                      onDoubleClick={(e) => {
                        if (player && onOpenPlayerReport) {
                          e.stopPropagation();
                          onOpenPlayerReport(player);
                        }
                      }}
                      className={`w-12 h-12 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-200 shadow-xl relative ${
                        isSelected
                          ? 'border-blue-400 bg-blue-950 scale-110 ring-4 ring-blue-500/30'
                          : player
                          ? 'border-blue-500 bg-slate-900 hover:scale-105 group-hover:border-blue-400'
                          : 'border-emerald-400/80 bg-emerald-950/80 hover:bg-emerald-900 hover:border-emerald-300'
                      }`}
                    >
                      {player ? (
                        <>
                          {player.fotoUrl ? (
                            <img src={player.fotoUrl} alt={player.nombre} referrerPolicy="no-referrer" className="w-full h-full rounded-full object-cover" />
                          ) : (
                            <span className="text-xs font-bold font-mono text-blue-400 uppercase">
                              {player.nombre.slice(0, 2)}
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAssignPlayer(pos.id, null);
                            }}
                            className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center text-[8px] font-bold"
                            title="Quitar jugador"
                          >
                            ✕
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="text-[11px] font-extrabold text-emerald-100 font-mono tracking-tight">
                            {pos.label}
                          </span>
                        </>
                      )}
                    </div>

                    {player ? (
                      <div 
                        className="mt-1 flex flex-col items-center text-center max-w-[110px]"
                        onDoubleClick={(e) => {
                          if (onOpenPlayerReport) {
                            e.stopPropagation();
                            onOpenPlayerReport(player);
                          }
                        }}
                        title={`Doble clic para ver el informe de ${player.nombre}`}
                      >
                        <div className="bg-slate-950/95 px-1.5 py-0.5 rounded border border-slate-800 shadow-lg flex flex-col items-center min-w-[55px] max-w-[105px] group-hover:border-blue-500/60 transition-colors">
                          <span className="text-[9px] font-bold text-white truncate max-w-[95px] leading-tight flex items-center gap-0.5">
                            <span>{player.nombre.split(' ')[0]}</span>
                            <FileText className="w-2 h-2 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity inline" />
                          </span>
                          <span className="text-[7.5px] font-medium text-blue-300 truncate max-w-[95px] leading-tight mt-0.5">
                            {player.equipo || 'Sin Equipo'}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <span className="text-[8px] text-emerald-300/60 font-mono uppercase mt-0.5">Vacío</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes / Observations Box */}
          <div className="pt-2 border-t border-slate-800 mt-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-400 flex items-center gap-1">
                <FileText className="w-3 h-3 text-blue-400" />
                <span>Notas Tácticas y Observaciones de Mercado</span>
              </span>
            </div>
            <textarea
              value={notes}
              onChange={(e) => handleNotesChange(e.target.value)}
              placeholder="Escribe aquí anotaciones específicas sobre prioridades de fichaje, acuerdos o variaciones tácticas para este campograma..."
              className="w-full h-14 bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none custom-scrollbar"
            />
          </div>
        </div>
      </div>

      </div>

      {/* Modal: Quick Add Player to Database & Campograma */}
      {showQuickAddPlayerModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold font-display uppercase tracking-wide text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-blue-400" />
                <span>Añadir Jugador a Cartera (Supabase)</span>
              </h3>
              <button
                onClick={() => setShowQuickAddPlayerModal(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div>
                <label className="block text-[10px] text-slate-400 uppercase mb-1">Nombre Completo / Apodo *</label>
                <input
                  type="text"
                  placeholder="Ej. Lucas Pérez"
                  value={quickPlayerName}
                  onChange={(e) => setQuickPlayerName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 uppercase mb-1">Equipo Actual</label>
                  <input
                    type="text"
                    placeholder="Ej. Deportivo de La Coruña"
                    value={quickPlayerTeam}
                    onChange={(e) => setQuickPlayerTeam(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase mb-1">Categoría</label>
                  <select
                    value={quickPlayerCategory}
                    onChange={(e) => setQuickPlayerCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="Primera RFEF">Primera RFEF</option>
                    <option value="Segunda RFEF">Segunda RFEF</option>
                    <option value="LaLiga Hypermotion">LaLiga Hypermotion</option>
                    <option value="Tercera RFEF">Tercera RFEF</option>
                    <option value="Internacional">Internacional</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 uppercase mb-1">Posición Principal</label>
                  <select
                    value={quickPlayerPos}
                    onChange={(e) => setQuickPlayerPos(e.target.value)}
                    className="w-full px-2 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-500 text-[11px]"
                  >
                    <option value="Portero">Portero</option>
                    <option value="Defensa Central">Defensa Central</option>
                    <option value="Lateral Derecho">Lateral Derecho</option>
                    <option value="Lateral Izquierdo">Lateral Izquierdo</option>
                    <option value="Mediocentro Defensivo">Mediocentro Defensivo</option>
                    <option value="Mediocentro">Mediocentro</option>
                    <option value="Mediapunta">Mediapunta</option>
                    <option value="Extremo Derecho">Extremo Derecho</option>
                    <option value="Extremo Izquierdo">Extremo Izquierdo</option>
                    <option value="Delantero Centro">Delantero Centro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase mb-1">Año Nacimiento</label>
                  <input
                    type="number"
                    value={quickPlayerYear}
                    onChange={(e) => setQuickPlayerYear(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase mb-1">Lateralidad</label>
                  <select
                    value={quickPlayerFoot}
                    onChange={(e) => setQuickPlayerFoot(e.target.value)}
                    className="w-full px-2 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-500 text-[11px]"
                  >
                    <option value="Diestro">Diestro</option>
                    <option value="Zurdo">Zurdo</option>
                    <option value="Ambidextro">Ambidextro</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 uppercase mb-1">Valoración / Dictamen</label>
                  <select
                    value={quickPlayerRec}
                    onChange={(e) => setQuickPlayerRec(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="FIRMAR">⭐ FIRMAR / CONTRATAR</option>
                    <option value="SEGUIR">👀 SEGUIR</option>
                    <option value="INTERESANTE">💡 EVALUAR / INTERESANTE</option>
                    <option value="POSIBLES SITUACIONES">🔄 POSIBLES SITUACIONES</option>
                    <option value="CATEGORIA SUPERIOR">⬆️ CATEGORÍA SUPERIOR</option>
                    <option value="DESCARTAR">❌ DESCARTAR</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase mb-1">Nota (1 - 10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={quickPlayerRating}
                    onChange={(e) => setQuickPlayerRating(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowQuickAddPlayerModal(false)}
                className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-400 hover:text-white transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleCreateQuickPlayer}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-lg transition-all"
              >
                <Database className="w-3.5 h-3.5" />
                <span>Guardar en Supabase</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Supabase & Vercel SQL / Config Modal */}
      {showSqlModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400 border border-amber-500/20">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white uppercase tracking-wider">
                    Vinculación Supabase & Vercel
                  </h3>
                  <p className="text-xs text-slate-400">
                    Campograma Septiembre 1ª RFEF Grupo I • Esquema SQL y Variables
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSqlModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-slate-800 space-x-2 overflow-x-auto">
              <button
                onClick={() => setActiveSqlTab('2rfef_g1')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === '2rfef_g1'
                    ? 'bg-slate-800 text-cyan-400 border-b-2 border-cyan-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {selectedItemForSql ? selectedItemForSql.nombre : 'Segunda RFEF G1 (Septiembre)'}
              </button>
              <button
                onClick={() => setActiveSqlTab('mercados_full')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'mercados_full'
                    ? 'bg-slate-800 text-sky-400 border-b-2 border-sky-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ❄️☀️ Mercados Invierno + Verano (14 Campogramas)
              </button>
              <button
                onClick={() => setActiveSqlTab('invierno')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'invierno'
                    ? 'bg-slate-800 text-cyan-400 border-b-2 border-cyan-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ❄️ Mercado Invierno (7 Campogramas)
              </button>
              <button
                onClick={() => setActiveSqlTab('verano')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'verano'
                    ? 'bg-slate-800 text-amber-400 border-b-2 border-amber-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ☀️ Mercado Verano (7 Campogramas)
              </button>
              <button
                onClick={() => setActiveSqlTab('2027_full')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === '2027_full'
                    ? 'bg-slate-800 text-yellow-400 border-b-2 border-yellow-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ⭐ Año 2027 Completo (35 Campogramas)
              </button>
              <button
                onClick={() => setActiveSqlTab('enero_2027')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'enero_2027'
                    ? 'bg-slate-800 text-cyan-400 border-b-2 border-cyan-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Enero 2027 (7 Campogramas)
              </button>
              <button
                onClick={() => setActiveSqlTab('febrero_2027')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'febrero_2027'
                    ? 'bg-slate-800 text-indigo-400 border-b-2 border-indigo-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Febrero 2027 (7 Campogramas)
              </button>
              <button
                onClick={() => setActiveSqlTab('marzo_2027')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'marzo_2027'
                    ? 'bg-slate-800 text-emerald-400 border-b-2 border-emerald-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Marzo 2027 (7 Campogramas)
              </button>
              <button
                onClick={() => setActiveSqlTab('abril_2027')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'abril_2027'
                    ? 'bg-slate-800 text-amber-400 border-b-2 border-amber-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Abril 2027 (7 Campogramas)
              </button>
              <button
                onClick={() => setActiveSqlTab('mayo_2027')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'mayo_2027'
                    ? 'bg-slate-800 text-rose-400 border-b-2 border-rose-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Mayo 2027 (7 Campogramas)
              </button>
              <button
                onClick={() => setActiveSqlTab('diciembre')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'diciembre'
                    ? 'bg-slate-800 text-teal-400 border-b-2 border-teal-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Carpeta Diciembre (Completa)
              </button>
              <button
                onClick={() => setActiveSqlTab('noviembre')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'noviembre'
                    ? 'bg-slate-800 text-blue-400 border-b-2 border-blue-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Carpeta Noviembre (1ª RFEF)
              </button>
              <button
                onClick={() => setActiveSqlTab('octubre')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'octubre'
                    ? 'bg-slate-800 text-orange-400 border-b-2 border-orange-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Carpeta Octubre (1ª RFEF)
              </button>
              <button
                onClick={() => setActiveSqlTab('sistemas_pos')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'sistemas_pos'
                    ? 'bg-slate-800 text-teal-400 border-b-2 border-teal-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sistemas & Posiciones SQL
              </button>
              <button
                onClick={() => setActiveSqlTab('septiembre')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'septiembre'
                    ? 'bg-slate-800 text-blue-400 border-b-2 border-blue-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Carpeta Septiembre (Completa)
              </button>
              <button
                onClick={() => setActiveSqlTab('live')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'live'
                    ? 'bg-slate-800 text-emerald-400 border-b-2 border-emerald-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Campogramas Actuales ({campogramas.length})
              </button>
              <button
                onClick={() => setActiveSqlTab('full')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'full'
                    ? 'bg-slate-800 text-purple-400 border-b-2 border-purple-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Esquema Completo DDL
              </button>
              <button
                onClick={() => setActiveSqlTab('vercel')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                  activeSqlTab === 'vercel'
                    ? 'bg-slate-800 text-amber-400 border-b-2 border-amber-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Variables en Vercel
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto space-y-3 font-mono text-xs">
              {activeSqlTab === '2rfef_g1' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL completo para crear las tablas <code className="text-amber-300">scouting_campogramas</code>, <code className="text-amber-300">scouting_sistemas_juego</code> y <code className="text-amber-300">scouting_posiciones_sistema</code> en Supabase y vincular el campograma (<strong className="text-cyan-300">{selectedItemForSql?.nombre || 'SEGUNDA RFEF GRUPO I - SEPTIEMBRE 2026'}</strong>) con sus 11 posiciones tácticas:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-cyan-300 overflow-x-auto select-all max-h-[300px]">
                      {selectedItemForSql ? getCampogramaSingleSQL(selectedItemForSql) : getCampogramaSegundaRFEFGrupo1SeptiembreSQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'mercados_full' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL maestro para los dos mercados (<strong>Mercado de Invierno</strong> y <strong>Mercado de Verano</strong>) con sus <strong>14 campogramas</strong> completos (1ª RFEF Grupos I y II + 2ª RFEF Grupos I al V) y sus posiciones tácticas en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-sky-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramasMercadosCompletoSQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'invierno' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL completo para la carpeta <strong>CAMPOGRAMAS DE INVIERNO</strong> con sus subcarpetas y 7 campogramas (<code className="text-cyan-300">1ª RFEF Grupos I y II</code> + <code className="text-cyan-300">2ª RFEF Grupos I, II, III, IV y V</code>) y sus posiciones tácticas en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-cyan-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramaInviernoSQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'verano' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL completo para la carpeta <strong>CAMPOGRAMAS DE VERANO</strong> con sus subcarpetas y 7 campogramas (<code className="text-amber-300">1ª RFEF Grupos I y II</code> + <code className="text-amber-300">2ª RFEF Grupos I, II, III, IV y V</code>) y sus posiciones tácticas en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-amber-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramaVeranoSQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === '2027_full' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL maestro para los 5 meses de 2027 (<strong>Enero, Febrero, Marzo, Abril y Mayo</strong>) con sus <strong>35 campogramas</strong> completos (1ª RFEF G1 y G2 + 2ª RFEF G1 a G5) y sus posiciones tácticas en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-yellow-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramas2027CompletoSQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'enero_2027' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL completo para la carpeta <strong>ENERO 2027</strong> con sus 7 campogramas (<code className="text-cyan-300">1ª RFEF Grupos I y II</code> + <code className="text-cyan-300">2ª RFEF Grupos I, II, III, IV y V</code>) y sus posiciones en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-cyan-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramaEnero2027SQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'febrero_2027' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL completo para la carpeta <strong>FEBRERO 2027</strong> con sus 7 campogramas (<code className="text-indigo-300">1ª RFEF Grupos I y II</code> + <code className="text-indigo-300">2ª RFEF Grupos I, II, III, IV y V</code>) y sus posiciones en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-indigo-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramaFebrero2027SQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'marzo_2027' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL completo para la carpeta <strong>MARZO 2027</strong> con sus 7 campogramas (<code className="text-emerald-300">1ª RFEF Grupos I y II</code> + <code className="text-emerald-300">2ª RFEF Grupos I, II, III, IV y V</code>) y sus posiciones en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-emerald-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramaMarzo2027SQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'abril_2027' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL completo para la carpeta <strong>ABRIL 2027</strong> con sus 7 campogramas (<code className="text-amber-300">1ª RFEF Grupos I y II</code> + <code className="text-amber-300">2ª RFEF Grupos I, II, III, IV y V</code>) y sus posiciones en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-amber-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramaAbril2027SQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'mayo_2027' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL completo para la carpeta <strong>MAYO 2027</strong> con sus 7 campogramas (<code className="text-rose-300">1ª RFEF Grupos I y II</code> + <code className="text-rose-300">2ª RFEF Grupos I, II, III, IV y V</code>) y sus posiciones en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-rose-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramaMayo2027SQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'diciembre' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL completo para crear la tabla <code className="text-amber-300">scouting_campogramas</code> y vincular la carpeta <strong>DICIEMBRE</strong> con todos sus 7 campogramas (<code className="text-teal-300">1ª RFEF Grupo I y II</code> + <code className="text-teal-300">2ª RFEF Grupos I, II, III, IV y V</code>) y sus posiciones tácticas en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-teal-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramaDiciembreSQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'noviembre' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL completo para crear la tabla <code className="text-amber-300">scouting_campogramas</code> y vincular la carpeta <strong>NOVIEMBRE</strong> con sus dos campogramas (<code className="text-blue-300">PRIMERA RFEF GRUPO I</code> y <code className="text-blue-300">PRIMERA RFEF GRUPO II</code>) y sus 11 posiciones y roles tácticos en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-blue-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramaNoviembreSQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'octubre' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL completo para crear la tabla <code className="text-amber-300">scouting_campogramas</code> y vincular la carpeta <strong>OCTUBRE</strong> con sus dos campogramas (<code className="text-orange-300">PRIMERA RFEF GRUPO I</code> y <code className="text-orange-300">PRIMERA RFEF GRUPO II</code>) y sus 11 posiciones y roles tácticos en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-orange-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramaOctubreSQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'sistemas_pos' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL para crear y poblar la tabla de <code className="text-teal-300">scouting_sistemas_juego</code> (4-4-2, 4-3-3, 4-2-3-1, 3-5-2, 5-4-1, 4-1-4-1) y la tabla de <code className="text-teal-300">scouting_posiciones_sistema</code> vinculando las posiciones y jugadores a cada sistema táctico:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-teal-300 overflow-x-auto select-all max-h-[300px]">
                      {getSistemasYPosicionesSQL(campogramas)}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'septiembre' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Script SQL completo para crear la tabla <code className="text-amber-300">scouting_campogramas</code> y vincular la carpeta <strong>SEPTIEMBRE</strong> con todos sus 7 campogramas (<code className="text-emerald-300">1ª RFEF Grupo I y II</code> + <code className="text-emerald-300">2ª RFEF Grupos I, II, III, IV y V</code>) y sus posiciones tácticas en Supabase:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-emerald-300 overflow-x-auto select-all max-h-[300px]">
                      {getCampogramaSeptiembreSQL()}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'live' && (
                <div className="space-y-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
                    <p className="text-slate-400 font-sans text-xs mb-2">
                      Este script SQL inserta o actualiza en Supabase <strong>todos tus {campogramas.length} campogramas actuales</strong> exactamente como los tienes configurados en este instante:
                    </p>
                    <pre className="bg-slate-900/90 p-3 rounded border border-slate-800 text-[11px] text-emerald-300 overflow-x-auto select-all max-h-[300px]">
                      {generateLiveCampogramasSQL(campogramas)}
                    </pre>
                  </div>
                </div>
              )}

              {activeSqlTab === 'full' && (
                <div className="space-y-2">
                  <p className="text-slate-400 font-sans text-xs">
                    Sentencias DDL completas para crear y parchear todas las tablas (<code className="text-blue-300">scouting_campogramas</code>, <code className="text-blue-300">scouting_players</code>, <code className="text-blue-300">scouting_match_reports</code>, <code className="text-blue-300">scouting_plan_semanal</code>, <code className="text-blue-300">scouting_settings</code>):
                  </p>
                  <pre className="bg-slate-950 p-3 rounded border border-slate-800 text-[11px] text-blue-300 overflow-x-auto select-all max-h-[320px]">
                    {getSQLInstructions()}
                  </pre>
                </div>
              )}

              {activeSqlTab === 'vercel' && (
                <div className="space-y-3 font-sans text-xs text-slate-300">
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
                    <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-emerald-400" />
                      <span>Cómo vincular con Vercel en 3 pasos:</span>
                    </h4>
                    <ol className="list-decimal list-inside space-y-1.5 text-slate-300 leading-relaxed font-sans">
                      <li>Ve a tu proyecto en <strong>Vercel Dashboard</strong> → <strong>Settings</strong> → <strong>Environment Variables</strong>.</li>
                      <li>Añade las siguientes variables de entorno obtenidas en <em>Supabase Dashboard → Project Settings → API</em>:</li>
                    </ol>
                    <div className="bg-slate-900 p-3 rounded border border-slate-800 font-mono text-[11px] space-y-1 text-amber-300">
                      <div>VITE_SUPABASE_URL=https://tu-proyecto.supabase.co</div>
                      <div>VITE_SUPABASE_ANON_KEY=tu-clave-anon-publica</div>
                    </div>
                    <p className="text-slate-400 text-[11px]">
                      3. Realiza un <strong>Redeploy</strong> en Vercel para que las variables surtan efecto. La aplicación sincronizará automáticamente todos los campogramas y prospectos en tiempo real con la nube.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                  isSupabaseConfigured() 
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800' 
                    : 'bg-amber-950/60 text-amber-400 border-amber-800'
                }`}>
                  {isSupabaseConfigured() ? '● Supabase Conectado' : '○ Supabase Modo Local'}
                </span>
              </div>

              <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={handleSyncCampogramasWithCloud}
                  disabled={isSyncingCloud}
                  className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-lg transition-all cursor-pointer"
                  title="Sincronizar ahora con la tabla de Supabase"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`} />
                  <span>{isSyncingCloud ? 'Sincronizando...' : 'Sincronizar Ahora'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const textToCopy = activeSqlTab === '2rfef_g1'
                      ? (selectedItemForSql ? getCampogramaSingleSQL(selectedItemForSql) : getCampogramaSegundaRFEFGrupo1SeptiembreSQL())
                      : activeSqlTab === '2027_full'
                        ? getCampogramas2027CompletoSQL()
                        : activeSqlTab === 'enero_2027'
                          ? getCampogramaEnero2027SQL()
                          : activeSqlTab === 'febrero_2027'
                            ? getCampogramaFebrero2027SQL()
                            : activeSqlTab === 'marzo_2027'
                              ? getCampogramaMarzo2027SQL()
                              : activeSqlTab === 'abril_2027'
                                ? getCampogramaAbril2027SQL()
                                : activeSqlTab === 'mayo_2027'
                                  ? getCampogramaMayo2027SQL()
                                  : activeSqlTab === 'diciembre'
                                    ? getCampogramaDiciembreSQL()
                                    : activeSqlTab === 'noviembre'
                                      ? getCampogramaNoviembreSQL()
                                      : activeSqlTab === 'octubre'
                                        ? getCampogramaOctubreSQL()
                                        : activeSqlTab === 'sistemas_pos'
                                          ? getSistemasYPosicionesSQL(campogramas)
                                          : activeSqlTab === 'septiembre' 
                                            ? getCampogramaSeptiembreSQL() 
                                            : activeSqlTab === 'live'
                                              ? generateLiveCampogramasSQL(campogramas)
                                              : activeSqlTab === 'full' 
                                                ? getSQLInstructions() 
                                                : `VITE_SUPABASE_URL=\nVITE_SUPABASE_ANON_KEY=`;
                    navigator.clipboard.writeText(textToCopy);
                    setCopiedSql(true);
                    setTimeout(() => setCopiedSql(false), 2500);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-lg transition-all cursor-pointer"
                >
                  {copiedSql ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span>¡Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copiar SQL</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSqlModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {renderConfirmationModal()}
    </>
  );
}
