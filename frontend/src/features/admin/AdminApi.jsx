import { axiosi } from "../../config/axios"

export const fetchSellerRequests=async()=>{
    try {
        const res=await axiosi.get(`/users/seller-requests`)
        return res.data
    } catch (error) {
        throw error.response.data
    }
}

export const approveSeller=async(id)=>{
    try {
        const res=await axiosi.patch(`/users/approve-seller/${id}`)
        return res.data
    } catch (error) {
        throw error.response.data
    }
}

export const rejectSeller=async(id)=>{
    try {
        const res=await axiosi.patch(`/users/reject-seller/${id}`)
        return res.data
    } catch (error) {
        throw error.response.data
    }
}
