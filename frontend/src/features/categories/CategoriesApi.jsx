import { axiosi } from "../../config/axios"

export const fetchAllCategories=async()=>{
    try {
        const res=await axiosi.get("/categories")
        return res.data
    } catch (error) {
        throw error.response.data
    }
}

export const addCategory=async(category)=>{
    try {
        const res=await axiosi.post("/categories",category)
        return res.data
    } catch (error) {
        throw error.response?.data || error
    }
}

export const updateCategoryById=async(update)=>{
    try {
        const res=await axiosi.patch(`/categories/${update.id}`,{name:update.name})
        return res.data
    } catch (error) {
        throw error.response?.data || error
    }
}

export const deleteCategoryById=async(id)=>{
    try {
        const res=await axiosi.delete(`/categories/${id}`)
        return res.data
    } catch (error) {
        throw error.response?.data || error
    }
}