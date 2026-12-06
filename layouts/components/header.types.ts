export enum Modules {
    Enterprise = 'enterprise',
    Project = 'project',
    Garments = 'garments',
    Environment = 'environment',
    CyberSecurity = 'cyber security',
    HRM = 'hrm',
    Health = 'health',
    Vendor = 'vendor',
    Admin = 'admin',
}

export type Module = Modules[keyof Modules];
