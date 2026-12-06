export interface EditAuditModalProps {
  opened: boolean;
  setOpenEditAuditModel: React.Dispatch<React.SetStateAction<boolean>>;
  mainRiskType: string;
  screenWidth: number;
  selectedAuditData: any;
  users: any;
  title?: string;
}
