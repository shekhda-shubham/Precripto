import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import { addBrand, deleteBrandById, fetchAllBrands, updateBrandById } from './BrandApi'

const initialState={
    status:"idle",
    brands:[],
    errors:null
}

export const fetchAllBrandsAsync=createAsyncThunk('brands/fetchAllBrandsAsync',async()=>{
    const brands=await fetchAllBrands()
    return brands
})

export const addBrandAsync=createAsyncThunk('brands/addBrandAsync',async(brand)=>{
    const created=await addBrand(brand)
    return created
})

export const updateBrandByIdAsync=createAsyncThunk('brands/updateBrandByIdAsync',async(update)=>{
    const updated=await updateBrandById(update)
    return updated
})

export const deleteBrandByIdAsync=createAsyncThunk('brands/deleteBrandByIdAsync',async(id)=>{
    await deleteBrandById(id)
    return id
})

const brandSlice=createSlice({
    name:"brandSlice",
    initialState:initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchAllBrandsAsync.pending,(state)=>{
                state.status='idle'
            })
            .addCase(fetchAllBrandsAsync.fulfilled,(state,action)=>{
                state.status='fulfilled'
                state.brands=action.payload
            })
            .addCase(fetchAllBrandsAsync.rejected,(state,action)=>{
                state.status='rejected'
                state.errors=action.error
            })
            .addCase(addBrandAsync.pending,(state)=>{
                state.status='pending'
            })
            .addCase(addBrandAsync.fulfilled,(state,action)=>{
                state.status='fulfilled'
                state.brands.push(action.payload)
            })
            .addCase(addBrandAsync.rejected,(state,action)=>{
                state.status='rejected'
                state.errors=action.error
            })
            .addCase(updateBrandByIdAsync.pending,(state)=>{
                state.status='pending'
            })
            .addCase(updateBrandByIdAsync.fulfilled,(state,action)=>{
                state.status='fulfilled'
                const index=state.brands.findIndex((item)=>item._id===action.payload._id)
                if(index!==-1){
                    state.brands[index]=action.payload
                }
            })
            .addCase(updateBrandByIdAsync.rejected,(state,action)=>{
                state.status='rejected'
                state.errors=action.error
            })
            .addCase(deleteBrandByIdAsync.pending,(state)=>{
                state.status='pending'
            })
            .addCase(deleteBrandByIdAsync.fulfilled,(state,action)=>{
                state.status='fulfilled'
                state.brands=state.brands.filter((item)=>item._id!==action.payload)
            })
            .addCase(deleteBrandByIdAsync.rejected,(state,action)=>{
                state.status='rejected'
                state.errors=action.error
            })

    }
})

// exporting selectors
export const selectBrandStatus=(state)=>state.BrandSlice.status
export const selectBrands=(state)=>state.BrandSlice.brands
export const selectBrandErrors=(state)=>state.BrandSlice.errors

export default brandSlice.reducer