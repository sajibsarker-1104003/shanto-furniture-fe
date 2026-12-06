import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { ColorScheme } from './ThemeSliceTypes';
import { initialState } from './ThemeSliceConstants';

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setColorScheme: (state, action: PayloadAction<ColorScheme>) => {
      state.colorScheme = action.payload;
    }
  }
});

export const { setColorScheme } = themeSlice.actions;

export default themeSlice.reducer;
