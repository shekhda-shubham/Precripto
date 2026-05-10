import { useSelector } from "react-redux"
import { selectLoggedInUser } from "../AuthSlice"
import { Navigate } from "react-router"


export const Protected = ({children, allowedRoles = []}) => {
    const loggedInUser=useSelector(selectLoggedInUser)

    if (!loggedInUser) {
        return <Navigate to={'/login'} replace={true}/>
    }

    if(!loggedInUser?.isVerified){
        return <Navigate to={'/verify-otp'} replace={true}/>
    }

    // Role-based check
    if (allowedRoles.length > 0 && !allowedRoles.includes(loggedInUser?.role)) {
        // Redirect unauthorized users to their respective "home" dashboards
        if (loggedInUser?.role === 'ADMIN' || loggedInUser?.role === 'SELLER') {
            return <Navigate to={'/admin/dashboard'} replace={true}/>
        }
        return <Navigate to={'/'} replace={true}/>
    }

    return children
}
