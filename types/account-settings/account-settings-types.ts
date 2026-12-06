export interface ItemProps extends React.ComponentPropsWithoutRef<'div'> {
  image: string;
  label: string;
  description: string;
}

export interface CompanyInfo {
  id: number;
  name: string;
  country: string;
  currency: string;
}
