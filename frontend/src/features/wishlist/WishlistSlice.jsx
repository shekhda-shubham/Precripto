import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import { createWishlistItem, deleteWishlistItemById, fetchWishlistByUserId, updateWishlistItemById } from './WishlistApi'

const initialState={
    wishlistItemUpdateStatus:"idle",
    wishlistItemAddStatus:'idle',
    wishlistItemDeleteStatus:"idle",
    wishlistFetchStatus:'idle',
    items:[], // LOGGED IN ITEMS
    guestItems: [], // GUEST ITEMS
    totalResults:0,
    errors:null,
    successMessage:null,
}

export const createWishlistItemAsync=createAsyncThunk('wishlist/createWishlistItemAsync',async(data)=>{
    const createdItem=await createWishlistItem(data)
    return createdItem
})

// SYNC GUEST WISHLIST TO USER ACCOUNT
export const syncGuestWishlistAsync = createAsyncThunk('wishlist/syncGuestWishlistAsync', async ({ userId, guestItems }) => {
    const results = [];
    for (const item of guestItems) {
        try {
            const added = await createWishlistItem({ user: userId, product: item.product._id });
            results.push(added);
        } catch (e) { console.error("Sync failed for item:", item); }
    }
    return results;
})

export const fetchWishlistByUserIdAsync=createAsyncThunk('wishlist/fetchWishlistByUserIdAsync',async(id)=>{
    const fetchedWishlist=await fetchWishlistByUserId(id)
    return fetchedWishlist
})
export const updateWishlistItemByIdAsync=createAsyncThunk('wishlist/updateWishlistItemByIdAsync',async(update)=>{
    const updatedWishlistItem=await updateWishlistItemById(update)
    return updatedWishlistItem
})
export const deleteWishlistItemByIdAsync=createAsyncThunk('wishlist/deleteWishlistItemByIdAsync',async(id)=>{
    const deletedWishlistItem=await deleteWishlistItemById(id)
    return deletedWishlistItem
})

const wishlistSlice=createSlice({
    name:"wishlistSlice",
    initialState:initialState,
    reducers:{
        resetWishlistItemUpdateStatus:(state)=>{
            state.wishlistItemUpdateStatus='idle'
        },
        resetWishlistItemAddStatus:(state)=>{
            state.wishlistItemAddStatus='idle'
        },
        resetWishlistItemDeleteStatus:(state)=>{
            state.wishlistItemDeleteStatus='idle'
        },
        resetWishlistFetchStatus:(state)=>{
            state.wishlistFetchStatus='idle'
        },
        // GUEST WISHLIST REDUCERS
        addToGuestWishlist: (state, action) => {
            const exists = state.guestItems.some(item => item.product._id === action.payload.product._id);
            if (!exists) {
                state.guestItems.push(action.payload);
            }
            state.wishlistItemAddStatus = 'fulfilled';
        },
        removeFromGuestWishlist: (state, action) => {
            state.guestItems = state.guestItems.filter(item => item.product._id !== action.payload);
            state.wishlistItemDeleteStatus = 'fulfilled';
        },
        clearGuestWishlist: (state) => {
            state.guestItems = [];
        }

    },
    extraReducers:(builder)=>{
        builder
            .addCase(createWishlistItemAsync.pending,(state)=>{
                state.wishlistItemAddStatus='pending'
            })
            .addCase(createWishlistItemAsync.fulfilled,(state,action)=>{
                state.wishlistItemAddStatus='fulfilled'
                state.items.push(action.payload)
            })
            .addCase(createWishlistItemAsync.rejected,(state,action)=>{
                state.wishlistItemAddStatus='rejected'
                state.errors=action.error
            })

            .addCase(syncGuestWishlistAsync.pending, (state) => {
                state.wishlistFetchStatus = 'pending';
            })
            .addCase(syncGuestWishlistAsync.fulfilled, (state, action) => {
                state.wishlistFetchStatus = 'fulfilled';
                state.items.push(...action.payload);
                state.guestItems = [];
            })

            .addCase(fetchWishlistByUserIdAsync.pending,(state)=>{
                state.wishlistFetchStatus='pending'
            })
            .addCase(fetchWishlistByUserIdAsync.fulfilled,(state,action)=>{
                state.wishlistFetchStatus='fulfilled'
                state.items=action.payload.data
                state.totalResults=action.payload.totalResults
            })
            .addCase(fetchWishlistByUserIdAsync.rejected,(state,action)=>{
                state.wishlistFetchStatus='rejected'
                state.errors=action.error
            })

            .addCase(updateWishlistItemByIdAsync.pending,(state)=>{
                state.wishlistItemUpdateStatus='pending'
            })
            .addCase(updateWishlistItemByIdAsync.fulfilled,(state,action)=>{
                state.wishlistItemUpdateStatus='fulfilled'
                const index=state.items.findIndex((item)=>item._id===action.payload._id)
                state.items[index]=action.payload
            })
            .addCase(updateWishlistItemByIdAsync.rejected,(state,action)=>{
                state.wishlistItemUpdateStatus='rejected'
                state.errors=action.error
            })

            .addCase(deleteWishlistItemByIdAsync.pending,(state)=>{
                state.wishlistItemDeleteStatus='pending'
            })
            .addCase(deleteWishlistItemByIdAsync.fulfilled,(state,action)=>{
                state.wishlistItemDeleteStatus='fulfilled'
                state.items=state.items.filter((item)=>item._id!==action.payload._id)
            })
            .addCase(deleteWishlistItemByIdAsync.rejected,(state,action)=>{
                state.wishlistItemDeleteStatus='rejected'
                state.errors=action.error
            })
    }
})


// exporting selectors
export const selectWishlistItems=(state)=>state.WishlistSlice?.items || []
export const selectGuestWishlistItems = (state) => state.WishlistSlice?.guestItems || []
export const selectWishlistFetchStatus=(state)=>state.WishlistSlice?.wishlistFetchStatus || 'idle'
export const selectWishlistItemUpdateStatus=(state)=>state.WishlistSlice?.wishlistItemUpdateStatus || 'idle'
export const selectWishlistItemAddStatus=(state)=>state.WishlistSlice?.wishlistItemAddStatus || 'idle'
export const selectWishlistItemDeleteStatus=(state)=>state.WishlistSlice?.wishlistItemDeleteStatus || 'idle'
export const selectWishlistErrors=(state)=>state.WishlistSlice?.errors || null
export const selectWishlistSuccessMessage=(state)=>state.WishlistSlice?.successMessage || null
export const selectWishlistTotalResults=(state)=>state.WishlistSlice?.totalResults || 0

// exporting actions
export const {resetWishlistFetchStatus,resetWishlistItemAddStatus,resetWishlistItemDeleteStatus,resetWishlistItemUpdateStatus, addToGuestWishlist, removeFromGuestWishlist, clearGuestWishlist}=wishlistSlice.actions

export default wishlistSlice.reducer