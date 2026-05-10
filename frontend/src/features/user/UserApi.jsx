import { axiosi } from "../../config/axios"

export const fetchLoggedInUserById=async(id)=>{
    try {
        const res=await axiosi.get(`/users/${id}`)
        return res.data
    } catch (error) {
        throw error.response.data
    }
}
export const updateUserById=async(update)=>{
    try {
        const res=await axiosi.patch(`/users/${update._id}`,update)
        return res.data
    } catch (error) {
        throw error.response.data
    }
}

export const applyToBecomeSeller=async(formData)=>{
    try {
        const res=await axiosi.post(`/users/apply-seller/${formData.get('id')}`,formData,{
            headers:{
                'Content-Type':'multipart/form-data'
            }
        })
        return res.data
    } catch (error) {
        throw error.response.data
    }
}

export const updateProfilePic=async(formData)=>{
    try {
        const res=await axiosi.post(`/users/profile-pic/${formData.get('id')}`,formData,{
            headers:{
                'Content-Type':'multipart/form-data'
            }
        })
        return res.data
    } catch (error) {
        throw error.response.data
    }
}

export const sendTestEmail=async(id)=>{
    try {
        const res=await axiosi.post(`/users/test-email/${id}`)
        return res.data
    } catch (error) {
        throw error.response.data
    }
}