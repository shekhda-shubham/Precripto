import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import {addToCart,fetchCartByUserId,updateCartItemById,deleteCartItemById, resetCartByUserId} from './CartApi'

const initialState={
    status:"idle",
    items:[],
    guestItems: [], // FOR GUEST USERS
    cartItemAddStatus:"idle",
    cartItemRemoveStatus:"idle",
    errors:null,
    successMessage:null
}

export const addToCartAsync=createAsyncThunk('cart/addToCartAsync',async(item)=>{
    const addedItem=await addToCart(item)
    return addedItem
})

// SYNC GUEST CART TO USER ACCOUNT
export const syncGuestCartAsync = createAsyncThunk('cart/syncGuestCartAsync', async ({ userId, guestItems }) => {
    const results = [];
    for (const item of guestItems) {
        try {
            const added = await addToCart({ user: userId, product: item.product._id, quantity: item.quantity });
            results.push(added);
        } catch (e) { console.error("Sync failed for item:", item); }
    }
    return results;
})

export const fetchCartByUserIdAsync=createAsyncThunk('cart/fetchCartByUserIdAsync',async(id)=>{
    const items=await fetchCartByUserId(id)
    return items
})
export const updateCartItemByIdAsync=createAsyncThunk('cart/updateCartItemByIdAsync',async(update)=>{
    const updatedItem=await updateCartItemById(update)
    return updatedItem
})
export const deleteCartItemByIdAsync=createAsyncThunk('cart/deleteCartItemByIdAsync',async(id)=>{
    const deletedItem=await deleteCartItemById(id)
    return deletedItem
})
export const resetCartByUserIdAsync=createAsyncThunk('cart/resetCartByUserIdAsync',async(userId)=>{
    const updatedCart=await resetCartByUserId(userId)
    return updatedCart
})

const cartSlice=createSlice({
    name:"cartSlice",
    initialState:initialState,
    reducers:{
        resetCartItemAddStatus:(state)=>{
            state.cartItemAddStatus='idle'
        },
        resetCartItemRemoveStatus:(state)=>{
            state.cartItemRemoveStatus='idle'
        },
        // GUEST CART REDUCERS
        addToGuestCart: (state, action) => {
            const existingIndex = state.guestItems.findIndex(item => item.product._id === action.payload.product._id);
            if (existingIndex >= 0) {
                state.guestItems[existingIndex].quantity += action.payload.quantity || 1;
            } else {
                state.guestItems.push(action.payload);
            }
            state.cartItemAddStatus = 'fulfilled';
        },
        removeFromGuestCart: (state, action) => {
            state.guestItems = state.guestItems.filter(item => item.product._id !== action.payload);
            state.cartItemRemoveStatus = 'fulfilled';
        },
        clearGuestCart: (state) => {
            state.guestItems = [];
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(addToCartAsync.pending,(state)=>{
                state.cartItemAddStatus='pending'
            })
            .addCase(addToCartAsync.fulfilled,(state,action)=>{
                state.cartItemAddStatus='fulfilled'
                state.items.push(action.payload)
            })
            .addCase(addToCartAsync.rejected,(state,action)=>{
                state.cartItemAddStatus='rejected'
                state.errors=action.error
            })

            .addCase(syncGuestCartAsync.pending, (state) => {
                state.status = 'pending';
            })
            .addCase(syncGuestCartAsync.fulfilled, (state, action) => {
                state.status = 'fulfilled';
                state.items.push(...action.payload);
                state.guestItems = [];
            })

            .addCase(fetchCartByUserIdAsync.pending,(state)=>{
                state.status='pending'
            })
            .addCase(fetchCartByUserIdAsync.fulfilled,(state,action)=>{
                state.status='fulfilled'
                state.items=action.payload
            })
            .addCase(fetchCartByUserIdAsync.rejected,(state,action)=>{
                state.status='rejected'
                state.errors=action.error
            })

            .addCase(updateCartItemByIdAsync.pending,(state)=>{
                state.status='pending'
            })
            .addCase(updateCartItemByIdAsync.fulfilled,(state,action)=>{
                state.status='fulfilled'
                const index=state.items.findIndex((item)=>item._id===action.payload._id)
                state.items[index]=action.payload
            })
            .addCase(updateCartItemByIdAsync.rejected,(state,action)=>{
                state.status='rejected'
                state.errors=action.error
            })

            .addCase(deleteCartItemByIdAsync.pending,(state)=>{
                state.cartItemRemoveStatus='pending'
            })
            .addCase(deleteCartItemByIdAsync.fulfilled,(state,action)=>{
                state.cartItemRemoveStatus='fulfilled'
                state.items=state.items.filter((item)=>item._id!==action.payload._id)
            })
            .addCase(deleteCartItemByIdAsync.rejected,(state,action)=>{
                state.cartItemRemoveStatus='rejected'
                state.errors=action.error
            })

            .addCase(resetCartByUserIdAsync.pending,(state)=>{
                state.status='pending'
            })
            .addCase(resetCartByUserIdAsync.fulfilled,(state)=>{
                state.status='fulfilled'
                state.items=[]
            })
            .addCase(resetCartByUserIdAsync.rejected,(state,action)=>{
                state.status='rejected'
                state.errors=action.error
            })
    }
})

// exporting selectors
export const selectCartStatus=(state)=>state.CartSlice?.status || 'idle'
export const selectCartItems=(state)=>state.CartSlice?.items || []
export const selectGuestCartItems = (state) => state.CartSlice?.guestItems || []
export const selectCartErrors=(state)=>state.CartSlice?.errors || null
export const selectCartSuccessMessage=(state)=>state.CartSlice?.successMessage || null
export const selectCartItemAddStatus=(state)=>state.CartSlice?.cartItemAddStatus || 'idle'
export const selectCartItemRemoveStatus=(state)=>state.CartSlice?.cartItemRemoveStatus || 'idle'

// exporting reducers
export const {resetCartItemAddStatus,resetCartItemRemoveStatus, addToGuestCart, removeFromGuestCart, clearGuestCart}=cartSlice.actions

export default cartSlice.reducer