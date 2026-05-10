import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import { addCategory, deleteCategoryById, fetchAllCategories, updateCategoryById } from './CategoriesApi'

const initialState={
    status:"idle",
    categories:[],
    errors:null
}

export const fetchAllCategoriesAsync=createAsyncThunk('categories/fetchAllCategoriesAsync',async()=>{
    const categories=await fetchAllCategories()
    return categories
})

export const addCategoryAsync=createAsyncThunk('categories/addCategoryAsync',async(category)=>{
    const created=await addCategory(category)
    return created
})

export const updateCategoryByIdAsync=createAsyncThunk('categories/updateCategoryByIdAsync',async(update)=>{
    const updated=await updateCategoryById(update)
    return updated
})

export const deleteCategoryByIdAsync=createAsyncThunk('categories/deleteCategoryByIdAsync',async(id)=>{
    await deleteCategoryById(id)
    return id
})

const categorySlice=createSlice({
    name:"categorySlice",
    initialState:initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchAllCategoriesAsync.pending,(state)=>{
                state.status='idle'
            })
            .addCase(fetchAllCategoriesAsync.fulfilled,(state,action)=>{
                state.status='fulfilled'
                state.categories=action.payload
            })
            .addCase(fetchAllCategoriesAsync.rejected,(state,action)=>{
                state.status='rejected'
                state.errors=action.error
            })
            .addCase(addCategoryAsync.pending,(state)=>{
                state.status='pending'
            })
            .addCase(addCategoryAsync.fulfilled,(state,action)=>{
                state.status='fulfilled'
                state.categories.push(action.payload)
            })
            .addCase(addCategoryAsync.rejected,(state,action)=>{
                state.status='rejected'
                state.errors=action.error
            })
            .addCase(updateCategoryByIdAsync.pending,(state)=>{
                state.status='pending'
            })
            .addCase(updateCategoryByIdAsync.fulfilled,(state,action)=>{
                state.status='fulfilled'
                const index=state.categories.findIndex((item)=>item._id===action.payload._id)
                if(index!==-1){
                    state.categories[index]=action.payload
                }
            })
            .addCase(updateCategoryByIdAsync.rejected,(state,action)=>{
                state.status='rejected'
                state.errors=action.error
            })
            .addCase(deleteCategoryByIdAsync.pending,(state)=>{
                state.status='pending'
            })
            .addCase(deleteCategoryByIdAsync.fulfilled,(state,action)=>{
                state.status='fulfilled'
                state.categories=state.categories.filter((item)=>item._id!==action.payload)
            })
            .addCase(deleteCategoryByIdAsync.rejected,(state,action)=>{
                state.status='rejected'
                state.errors=action.error
            })

    }
})

// exporting selectors
export const selectCategoryStatus=(state)=>state.CategoriesSlice.status
export const selectCategories=(state)=>state.CategoriesSlice.categories
export const selectCategoryErrors=(state)=>state.CategoriesSlice.errors

export default categorySlice.reducer