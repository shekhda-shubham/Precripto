import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate} from 'react-router-dom'
import { addProductAsync, resetProductAddStatus, selectProductAddStatus,updateProductByIdAsync } from '../../products/ProductSlice'
import { Button, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Typography, useMediaQuery, useTheme } from '@mui/material'
import { useForm } from "react-hook-form"
import { selectBrands } from '../../brands/BrandSlice'
import { selectCategories } from '../../categories/CategoriesSlice'
import { selectUserInfo } from '../../user/UserSlice'
import { toast } from 'react-toastify'

export const AddProduct = () => {

    const {register,handleSubmit,reset,formState: { errors }} = useForm()

    const dispatch=useDispatch()
    const brands=useSelector(selectBrands)
    const categories=useSelector(selectCategories)
    const productAddStatus=useSelector(selectProductAddStatus)
    const navigate=useNavigate()
    const theme=useTheme()
    const userInfo=useSelector(selectUserInfo)
    const is1100=useMediaQuery(theme.breakpoints.down(1100))
    const is480=useMediaQuery(theme.breakpoints.down(480))

    useEffect(()=>{
        if(productAddStatus==='fullfilled'){
            reset()
            toast.success("New product added")
            navigate("/admin/dashboard")
        }
        else if(productAddStatus==='rejected'){
            toast.error("Error adding product, please try again later")
        }
    },[productAddStatus])

    useEffect(()=>{
        return ()=>{
            dispatch(resetProductAddStatus())
        }
    },[])

    const handleAddProduct=async(data)=>{
        let thumbnailStr = data.thumbnail;
        if(data.thumbnailLocal && data.thumbnailLocal[0]) {
            const reader = new FileReader();
            reader.readAsDataURL(data.thumbnailLocal[0]);
            thumbnailStr = await new Promise((resolve) => {
                reader.onload = () => resolve(reader.result);
            });
        }
        
        let imagesStrings = [];
        for(let i=0; i<4; i++) {
            let imgStr = data[`image${i}`];
            if(data[`imageLocal${i}`] && data[`imageLocal${i}`][0]) {
                const reader = new FileReader();
                reader.readAsDataURL(data[`imageLocal${i}`][0]);
                imgStr = await new Promise((resolve) => {
                    reader.onload = () => resolve(reader.result);
                });
            }
            imagesStrings.push(imgStr || "");
        }

        const newProduct={...data, thumbnail: thumbnailStr, images: imagesStrings, sellerId:userInfo._id}
        delete newProduct.image0
        delete newProduct.image1
        delete newProduct.image2
        delete newProduct.image3
        delete newProduct.thumbnailLocal
        delete newProduct.imageLocal0
        delete newProduct.imageLocal1
        delete newProduct.imageLocal2
        delete newProduct.imageLocal3

        dispatch(addProductAsync(newProduct))
    }

    
  return (
    <Stack p={'0 16px'} justifyContent={'center'} alignItems={'center'} flexDirection={'row'} >
        

        <Stack width={is1100?"100%":"60rem"} rowGap={4} mt={is480?4:6} mb={6} component={'form'} noValidate onSubmit={handleSubmit(handleAddProduct)}> 
            
            {/* feild area */}
            <Stack rowGap={3}>
                <Stack>
                    <Typography variant='h6' fontWeight={400} gutterBottom>Title</Typography>
                    <TextField {...register("title",{required:'Title is required'})}/>
                </Stack> 

                <Stack flexDirection={'row'} columnGap={3} width={'100%'}>

                    <FormControl fullWidth>
                        <InputLabel id="brand-selection">Brand</InputLabel>
                        {userInfo?.role === 'SELLER' ? (
                            <Select 
                                value={brands.find(b => b.name === userInfo.manufacturerName)?._id || ''} 
                                labelId="brand-selection" 
                                label="Brand"
                                disabled
                                {...register("brand", { required: "Brand is required" })}
                            >
                                <MenuItem value={brands.find(b => b.name === userInfo.manufacturerName)?._id || ''}>
                                    {userInfo.manufacturerName}
                                </MenuItem>
                            </Select>
                        ) : (
                            <Select {...register("brand", { required: "Brand is required" })} labelId="brand-selection" label="Brand">
                                {brands.map((brand) => (
                                    <MenuItem key={brand._id} value={brand._id}>{brand.name}</MenuItem>
                                ))}
                            </Select>
                        )}
                    </FormControl>


                    <FormControl fullWidth>
                        <InputLabel id="category-selection">Category</InputLabel>
                        <Select {...register("category",{required:"category is required"})} labelId="category-selection" label="Category">
                            
                            {
                                categories.map((category)=>(
                                    <MenuItem value={category._id}>{category.name}</MenuItem>
                                ))
                            }

                        </Select>
                    </FormControl>

                </Stack>


                <Stack>
                    <Typography variant='h6' fontWeight={400}  gutterBottom>Description</Typography>
                    <TextField multiline rows={4} {...register("description",{required:"Description is required"})}/>
                </Stack>

                <Stack>
                    <Typography variant='h6' fontWeight={400} gutterBottom>Ailments / Symptoms Treated</Typography>
                    <TextField placeholder="e.g., headache, fever, cold" {...register("symptoms", {required:"Please enter at least one tag for the chatbot"})}/>
                </Stack>

                <Stack flexDirection={'row'}>
                    <Stack flex={1}>
                        <Typography variant='h6' fontWeight={400}  gutterBottom>Price</Typography>
                        <TextField type='number' {...register("price",{required:"Price is required"})}/>
                    </Stack>
                    <Stack flex={1}>
                        <Typography variant='h6' fontWeight={400}  gutterBottom>Discount {is480?"%":"Percentage"}</Typography>
                        <TextField type='number' {...register("discountPercentage",{required:"discount percentage is required"})}/>
                    </Stack>
                </Stack>

                <Stack>
                    <Typography variant='h6'  fontWeight={400} gutterBottom>Stock Quantity</Typography>
                    <TextField type='number' {...register("stockQuantity",{required:"Stock Quantity is required"})}/>
                </Stack>

                <Stack flexDirection={'row'} alignItems={'center'} columnGap={1}>
                    <input type="checkbox" id="isPrescriptionRequired" {...register("isPrescriptionRequired")} style={{width:'20px', height:'20px', accentColor:'#2EB29B'}} />
                    <Typography component="label" htmlFor="isPrescriptionRequired" variant='body1' fontWeight={400} sx={{cursor:'pointer'}}>Requires Prescription / Doctor's Certificate?</Typography>
                </Stack>
                <Stack>
                    <Typography variant='h6'  fontWeight={400} gutterBottom>Thumbnail</Typography>
                    <Stack flexDirection={'row'} columnGap={2} alignItems={'center'}>
                        <TextField fullWidth placeholder='Thumbnail URL' {...register("thumbnail")} />
                        <Typography>OR</Typography>
                        <TextField type='file' inputProps={{ accept: 'image/*' }} {...register("thumbnailLocal")} />
                    </Stack>
                </Stack>

                <Stack>
                    <Typography variant='h6'  fontWeight={400} gutterBottom>Product Images</Typography>
                    <Stack rowGap={2}>
                        {[0, 1, 2, 3].map((index) => (
                            <Stack key={index} flexDirection={'row'} columnGap={2} alignItems={'center'}>
                                <TextField fullWidth placeholder={`Image ${index + 1} URL`} {...register(`image${index}`)} />
                                <Typography>OR</Typography>
                                <TextField type='file' inputProps={{ accept: 'image/*' }} {...register(`imageLocal${index}`)} />
                            </Stack>
                        ))}
                    </Stack>
                </Stack>

            </Stack>

            {/* action area */}
            <Stack flexDirection={'row'} alignSelf={'flex-end'} columnGap={is480?1:2}>
                <Button size={is480?'medium':'large'} variant='contained' type='submit'>Add Product</Button>
                <Button size={is480?'medium':'large'} variant='outlined' color='error' component={Link} to={'/admin/dashboard'}>Cancel</Button>
            </Stack>

        </Stack>

    </Stack>
  )
}
