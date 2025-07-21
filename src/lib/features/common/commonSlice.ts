// features/common/commonSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CommonState {
  menuOpen: boolean;
  loading: boolean;
  clientCode: string;
  clientId: string;
}

const initialState: CommonState = {
  menuOpen: false,
  loading: false,
  clientCode: 'CM',
  clientId:'MEIL-5345'
};

export const commonSlice = createSlice({
  name: 'common',
  initialState,
  reducers: {
    setMenuOpenState(state, action: PayloadAction<boolean>) {
      state.menuOpen = action.payload;
    },
    setClientCode(state, action: PayloadAction<string>) {
      state.clientCode = action.payload;
    },
    setClientId(state, action: PayloadAction<string>) {
      state.clientId = action.payload;
    },
  },
});

export const { setMenuOpenState, setClientCode, setClientId } = commonSlice.actions;

export default commonSlice.reducer;
