import { createAsyncThunk } from '@reduxjs/toolkit';
import { getClientDetailsApi } from 'common/data/api';

export const loadClientDetails = createAsyncThunk('common/loadProducts', async () => {
  try {
    const data = await getClientDetailsApi();
    return data;
  } catch (error) {
    console.log('error fetching products', error);
  }
});
