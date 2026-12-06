import { configureStore } from '@reduxjs/toolkit';

import { AuthReducer } from './slices/AuthSlice';
import { ThemeReducer } from './slices/ThemeSlice';
import { ModuleReducer } from './slices/ModuleSlice';
import { PdfDataReducer } from './slices/AuditPdfSlice';

export const store = configureStore({
  reducer: {
    auth: AuthReducer,
    theme: ThemeReducer,
    module: ModuleReducer,
    pdfData: PdfDataReducer
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
