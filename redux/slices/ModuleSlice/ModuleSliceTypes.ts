export type ModuleScheme = 'enterprise' | 'project' | 'garments' | 'environment' | 'cyber security' | 'hrm' | 'health' | 'vendor' | 'admin';

export interface ModuleState {
  moduleScheme: ModuleScheme;
  originalId: number | null;
}
