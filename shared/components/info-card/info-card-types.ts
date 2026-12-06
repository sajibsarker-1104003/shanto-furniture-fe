export interface IInfoCardProps {
  logo?: any;
  data?: number | string | null;
  title?: string;
  bgColor?: string;
  textColor?: string;
  pageRoute?: string;
  order?: 'tdi' | 'tid' | 'dti' | 'dit' | 'idt' | 'itd';
}
