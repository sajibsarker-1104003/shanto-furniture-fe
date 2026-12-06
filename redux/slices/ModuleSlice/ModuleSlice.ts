import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { axios } from '@/config';
import { ModuleScheme } from './ModuleSliceTypes';
import { INITIAL_MODULE_STATE } from './ModuleSliceConstants';

export const fetchOriginalIdAsync = createAsyncThunk(
    'module/fetchOriginalId',
    async (module: ModuleScheme, { rejectWithValue }) => {
      try {
        const response = await axios.get('/product-list/get-data');
        
        const originalId = response.data.find((item: any) => item.name.toLowerCase() === module)?.originalId || null;
  
        return originalId;
      } catch (error: any) {
        if (error.response && error.response.data && error.response.data.message) {
          const errorMessage = error.response.data.message;
          return rejectWithValue(errorMessage);
        } else {
          const message = 'An error occurred while fetching product list!';
          return rejectWithValue(message);
        }
      }
    }
  );
  
  const moduleSlice = createSlice({
    name: 'module',
    initialState: INITIAL_MODULE_STATE,
    reducers: {
      setModuleScheme: (state, action: PayloadAction<ModuleScheme>) => {
        state.moduleScheme = action.payload;
      },
    },
    extraReducers: (builder) => {
      builder.addCase(fetchOriginalIdAsync.fulfilled, (state, action) => {
        state.originalId = action.payload;
      });
    },
  });
  
  export const { setModuleScheme } = moduleSlice.actions;
  export default moduleSlice.reducer;
