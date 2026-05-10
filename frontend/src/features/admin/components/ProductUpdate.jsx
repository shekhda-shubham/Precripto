import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { clearSelectedProduct, fetchProductByIdAsync,resetProductUpdateStatus, selectProductUpdateStatus, selectSelectedProduct, updateProductByIdAsync } from '../../products/ProductSlice'
import { Button, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Typography, useMediaQuery, useTheme } from '@mui/material'
import { useForm } from "react-hook-form"
import { selectBrands } from '../../brands/BrandSlice'
import { selectCategories } from '../../categories/CategoriesSlice'
import { toast } from 'react-toastify'

export const ProductUpdate = () => {

    const {register,handleSubmit,watch,formState: { errors }} = useForm()

    const {id}=useParams()
    const dispatch=useDispatch()
    const selectedProduct=useSelector(selectSelectedProduct)
    const brands=useSelector(selectBrands)
    const categories=useSelector(selectCategories)
    const productUpdateStatus=useSelector(selectProductUpdateStatus)
    const navigate=useNavigate()
    const theme=useTheme()
    const is1100=useMediaQuery(theme.breakpoints.down(1100))
    const is480=useMediaQuery(theme.breakpoints.down(480))


    useEffect(()=>{
        if(id){
            dispatch(fetchProductByIdAsync(id))
        }
    },[id])

    useEffect(()=>{
        if(productUpdateStatus==='fullfilled'){
            toast.success("Product Updated")
            navigate("/admin/dashboard")
        }
        else if(productUpdateStatus==='rejected'){
            toast.error("Error updating product, please try again later")
        }
    },[productUpdateStatus])

    useEffect(()=>{
        return ()=>{
            dispatch(clearSelectedProduct())
            dispatch(resetProductUpdateStatus())
        }
    },[])

    const handleProductUpdate=async(data)=>{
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
            if(imgStr) imagesStrings.push(imgStr)
        }

        const productUpdate={...data,_id:selectedProduct._id, thumbnail: thumbnailStr, images: imagesStrings}
        delete productUpdate?.image0
        delete productUpdate?.image1
        delete productUpdate?.image2
        delete productUpdate?.image3
        delete productUpdate?.thumbnailLocal
        delete productUpdate?.imageLocal0
        delete productUpdate?.imageLocal1
        delete productUpdate?.imageLocal2
        delete productUpdate?.imageLocal3

        dispatch(updateProductByIdAsync(productUpdate))
    }


  return (
    <Stack p={'0 16px'} justifyContent={'center'} alignItems={'center'} flexDirection={'row'} >
        
        {
            selectedProduct &&
        
        <Stack width={is1100?"100%":"60rem"} rowGap={4} mt={is480?4:6} mb={6} component={'form'} noValidate onSubmit={handleSubmit(handleProductUpdate)}> 
            
            {/* feild area */}
            <Stack rowGap={3}>
                <Stack>
                    <Typography variant='h6' fontWeight={400} gutterBottom>Title</Typography>
                    <TextField {...register("title",{required:'Title is required',value:selectedProduct.title})}/>
                </Stack> 

                <Stack flexDirection={'row'} >

                    <FormControl fullWidth>
                        <InputLabel id="brand-selection">Brand</InputLabel>
                        <Select defaultValue={selectedProduct.brand._id} {...register("brand",{required:"Brand is required"})} labelId="brand-selection" label="Brand">
                            
                            {
                                brands.map((brand)=>(
                                    <MenuItem value={brand._id}>{brand.name}</MenuItem>
                                ))
                            }

                        </Select>
                    </FormControl>


                    <FormControl fullWidth>
                        <InputLabel id="category-selection">Category</InputLabel>
                        <Select defaultValue={selectedProduct.category._id} {...register("category",{required:"category is required"})} labelId="category-selection" label="Category">
                            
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
                    <TextField multiline rows={4} {...register("description",{required:"Description is required",value:selectedProduct.description})}/>
                </Stack>

                <Stack>
                    <Typography variant='h6' fontWeight={400} gutterBottom>Ailments / Symptoms Treated</Typography>
                    <TextField placeholder="e.g., headache, fever, cold" {...register("symptoms", {required:"Please enter at least one tag for the chatbot",value:selectedProduct.symptoms})}/>
                </Stack>

                <Stack flexDirection={'row'}>
                    <Stack flex={1}>
                        <Typography variant='h6' fontWeight={400}  gutterBottom>Price</Typography>
                        <TextField type='number' {...register("price",{required:"Price is required",value:selectedProduct.price})}/>
                    </Stack>
                    <Stack flex={1}>
                        <Typography variant='h6' fontWeight={400}  gutterBottom>Discount {is480?"%":"Percentage"}</Typography>
                        <TextField type='number' {...register("discountPercentage",{required:"discount percentage is required",value:selectedProduct.discountPercentage})}/>
                    </Stack>
                </Stack>

                <Stack>
                    <Typography variant='h6'  fontWeight={400} gutterBottom>Stock Quantity</Typography>
                    <TextField type='number' {...register("stockQuantity",{required:"Stock Quantity is required",value:selectedProduct.stockQuantity})}/>
                </Stack>

                <Stack flexDirection={'row'} alignItems={'center'} columnGap={1}>
                    <input type="checkbox" id="isPrescriptionRequired" {...register("isPrescriptionRequired", {value:selectedProduct.isPrescriptionRequired})} defaultChecked={selectedProduct.isPrescriptionRequired} style={{width:'20px', height:'20px', accentColor:'#2EB29B'}} />
                    <Typography component="label" htmlFor="isPrescriptionRequired" variant='body1' fontWeight={400} sx={{cursor:'pointer'}}>Requires Prescription / Doctor's Certificate?</Typography>
                </Stack>
                <Stack>
                    <Typography variant='h6'  fontWeight={400} gutterBottom>Thumbnail</Typography>
                    <Stack flexDirection={'row'} columnGap={2} alignItems={'center'}>
                        <TextField fullWidth placeholder='Thumbnail URL' {...register("thumbnail",{value:selectedProduct.thumbnail})}/>
                        <Typography>OR</Typography>
                        <TextField type='file' inputProps={{ accept: 'image/*' }} {...register("thumbnailLocal")} />
                    </Stack>
                </Stack>

                <Stack>
                    <Typography variant='h6'  fontWeight={400} gutterBottom>Product Images</Typography>
                    <Stack rowGap={2}>
                        {
                            selectedProduct.images.map((image,index)=>(
                                <Stack key={index} flexDirection={'row'} columnGap={2} alignItems={'center'}>
                                    <TextField fullWidth placeholder={`Image ${index + 1} URL`} {...register(`image${index}`,{value:image})}/>
                                    <Typography>OR</Typography>
                                    <TextField type='file' inputProps={{ accept: 'image/*' }} {...register(`imageLocal${index}`)} />
                                </Stack>
                            ))
                        }
                    </Stack>
                </Stack>

            </Stack>


            {/* action area */}
            <Stack flexDirection={'row'} alignSelf={'flex-end'} columnGap={is480?1:2}>
                <Button size={is480?'medium':'large'} variant='contained' type='submit'>Update</Button>
                <Button size={is480?'medium':'large'} variant='outlined' color='error' component={Link} to={'/admin/dashboard'}>Cancel</Button>
            </Stack>


        </Stack>
        }

    </Stack>
  )
}
