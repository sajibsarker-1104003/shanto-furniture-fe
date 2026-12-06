export interface EditCategoryModalProps {
    opened: boolean;
    setOpenEditCategory: React.Dispatch<React.SetStateAction<boolean>>;
    screenWidth: number;
    category: any;
    title?: string;
    categoryInfo: any;
}
