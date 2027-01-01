import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from 'axios'

import {Url} from '../../url/url'
import { loadToys, savedToys } from '../../utils/toyList'

export const productdata = createAsyncThunk('productdata', () => loadToys(() => axios.get(`${Url}/product`, { timeout: 8000 }).then(response => response.data)))

const ProductSlice = createSlice({
    name: "product data",
    // The last list this browser saw, so a refresh never starts from an empty page.
    initialState: {
        isLoading: false,
        isError: false,
        data: savedToys()
    },
    extraReducers: (builder)=>{
        builder.addCase(productdata.pending, (state)=>{
          state.isLoading = true;
          state.isError = false;
        })
      builder.addCase(productdata.fulfilled, (state,action)=>{
        state.isLoading = false;
        state.data = action.payload;
      });
      builder.addCase(productdata.rejected, (state)=>{
        state.isLoading = false;
        state.isError = true;
      })
    }
})

export default ProductSlice.reducer;


 



