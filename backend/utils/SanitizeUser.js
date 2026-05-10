exports.sanitizeUser=(user)=>{
    return {_id:user._id,name:user.name,email:user.email,isVerified:user.isVerified,isAdmin:user.isAdmin,role:user.role,sellerStatus:user.sellerStatus,manufacturerName:user.manufacturerName}
}