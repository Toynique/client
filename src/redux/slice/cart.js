import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from 'axios' 
import {Url} from '../../url/url'
import {mergeGuestCart, rememberEarlier} from '../../utils/guestCart'

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("usertoken") || ""}` } })
let merging
const moveGuestCart = id => {
  merging ||= mergeGuestCart(localStorage, {
    list: async () => (await axios.get(`${Url}/cart/${id}`, auth())).data,
    add: productId => axios.post(`${Url}/cart/add`, { productId }, auth()),
    setQuantity: (cartId, quantity) => axios.put(`${Url}/cart/quantity/${cartId}`, { quantity }, auth())
  }).then(earlier => rememberEarlier(sessionStorage, earlier)).catch(() => {}).finally(() => { merging = undefined })
  return merging
}

export const cartdata =  createAsyncThunk('cartdata', async (id)=>{ 
  if(id){
    await moveGuestCart(id)
    const response = await axios.get(`${Url}/cart/${id}`, { headers: { Authorization: `Bearer ${localStorage.getItem("usertoken") || ""}` } }).then(data => data.data)  
     return response 
    }
    else{
      return []
    }
  }) 

const CartSlice = createSlice({
    name: "cart data",
    initialState: { 
        isLoading: false,
        data: []
    },
    extraReducers: (builder)=>{
        builder.addCase(cartdata.pending, (state,action)=>{
          state.isLoading = true;
          state.isError = false;
        })
    
      builder.addCase(cartdata.fulfilled, (state,action)=>{
        state.isLoading = false; 
        state.data = action.payload; 
      });
      builder.addCase(cartdata.rejected, (state,action)=>{ 
        state.isLoading = false;
        state.isError = true;
      })
    }
})
 
export default CartSlice.reducer;


 



