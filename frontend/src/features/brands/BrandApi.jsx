import { axiosi } from "../../config/axios";

export const fetchAllBrands=async()=>{
    try {
        const res=await axiosi.get("/brands")
        return res.data
    } catch (error) {
        throw error.response.data
    }
}

export const addBrand=async(brand)=>{
    try {
        const res=await axiosi.post("/brands",brand)
        return res.data
    } catch (error) {
        throw error.response?.data || error
    }
}

export const updateBrandById=async(update)=>{
    try {
        const res=await axiosi.patch(`/brands/${update.id}`,{name:update.name})
        return res.data
    } catch (error) {
        throw error.response?.data || error
    }
}

export const deleteBrandById=async(id)=>{
    try {
        const res=await axiosi.delete(`/brands/${id}`)
        return res.data
    } catch (error) {
        throw error.response?.data || error
    }
}