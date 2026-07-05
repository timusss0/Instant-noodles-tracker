export interface NoodleLog {
  date: string; // Format YYYY-MM-DD
  type: 'pedas' | 'tidak_pedas' | null;
  hasPain: boolean; // Menandakan apakah perut kanan sakit di hari tersebut
}
