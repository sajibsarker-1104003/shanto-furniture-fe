export interface EditBillingModalProps {
  opened: boolean;
  setOpenEditBillInfo: React.Dispatch<React.SetStateAction<boolean>>;
  screenWidth: number;
  payment: any;
  title?: string;
}

export interface EditBillingFormType {
  licenseType: string;
  price: number;
  billingType: string;
}
