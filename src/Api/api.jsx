import React from 'react'
import axios from "axios";
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';   
import { Url } from "../url/url" ; 
 





export const addUserApi = async (data, navigate) => {
    const { name, email, phone, password } = data;
    try {
        if (!(name && email && phone && password)) {
            Swal.fire('All fields are required');
            return false;
        }
        await axios.post(`${Url}/user/add`, data);
        await Swal.fire({
            position: 'top-end',
            icon: 'success',
            title: 'Signup Success',
            showConfirmButton: false,
            timer: 1500
        });
        if (typeof navigate === 'function') navigate('/');
        return true;
    } catch (error) {
        console.error('User signup failed:', { status: error?.response?.status || error?.status || 'unknown' });
        return false;
    }
}

export const userVerifyCheck = async(id)=>{
    try {
        const response = await axios.get(`${Url}/user/checkverify/${id}`) 
        return response.data
    } catch (error) {
        console.log(error.message)
        throw new Error(error.message);
        
    }
}
export const userAccountVerify = async(id, token)=>{
    if (!/^[a-f0-9]{24}$/i.test(id || "") || !/^[a-f0-9]{64}$/.test(token || "")) {
        throw new Error("A valid email verification link is required.");
    }
    try {
        const response = await axios.post(`${Url}/user/verify-account/${id}`, { token })
        // console.log("verify account user", response);
        Swal.fire({
            position: 'top-end',
            icon: 'success',
            title: 'Account Verified Success',
            showConfirmButton: false,
            timer: 1500
        }) 
        // return response.data
        return true
    } catch (error) {
        Swal.fire({
            position: 'top-end',
            icon: 'error',
            title: 'something went wrong',
            showConfirmButton: false,
            timer: 1500
        })  
        return false
    }
}

export const loginUser = async(data) =>{
    try {

        const response = await axios.post(`${Url}/user/login`, data)  
        return {"data" :response.data, "status" :response.status} 
    } catch (error) { 
        Swal.fire({
            position: 'top-end',
            icon: 'error',
            title: 'something went wrong',
            showConfirmButton: false,
            timer: 1500
        }) 
        return error
    }
}
export const resendVerifyMail = async(id) => {
    try {
        await axios.get(`${Url}/user/resendverifymail/${id}`)  
        Swal.fire({
            position: 'top-end',
            icon: 'success',
            // title: 'mail send',
            text: "A verification email has been sent to your registered email address. Please check your inbox (and spam folder).",
            showConfirmButton: true,
            // timer: 1500
        })
    } catch (error) { 
        Swal.fire({
            position: 'top-end',
            icon: 'error',
            title: 'something went wrong',
            showConfirmButton: false,
            timer: 1500
        })  
    }
}



export const removeCartProduct = async (cartId)=>{
    try {
        await axios.delete(`${Url}/cart/remove/${cartId}`, { headers: { Authorization: `Bearer ${localStorage.getItem("usertoken") || ""}` } })  
        toast.info("Product Removed" , {autoClose: 1500,});
        return true
    } catch (error) {
        console.log("error: ", error);
    }
}

export const addCartApi = async (userId, productId)=>{
     
    try { 
        const data = await axios.post(`${Url}/cart/add`, {productId, userId}, { headers: { Authorization: `Bearer ${localStorage.getItem("usertoken") || ""}` } }) 
        toast.success("added to Cart",  {autoClose: 1500,})
        return data
        
    } catch (error) { 
        if(error.response?.status === 401){
        toast.info(`${error.response.data.message}` , {autoClose: 1500,});
        return error
        }
        return error;
    }
    
    
}
export const productQuantityCart = async(cartId, quantity)=>{
    try {
        const data = await axios.put(`${Url}/cart/quantity/${cartId}`, {quantity}, { headers: { Authorization: `Bearer ${localStorage.getItem("usertoken") || ""}` } }) 
        return data
    } catch (error) {
        return error;
    }
}



export const addWishlistApi = async (userId, productId)=>{
    try {
        const data = await axios.post(`${Url}/wishlist/add`, {productId, userId}, { headers: { Authorization: `Bearer ${localStorage.getItem("usertoken") || ""}` } }) 
        toast.dismiss("wishlist-status");
        toast.success("Added to Wishlist", {autoClose: 1500, toastId: "wishlist-status"})
        return data
    } catch (error) { 

        return error;
    }
}
export const removeWishlist = async (wishlistId)=>{  
     
        try {
            const data = await axios.delete(`${Url}/wishlist/remove/${wishlistId}`, { headers: { Authorization: `Bearer ${localStorage.getItem("usertoken") || ""}` } })
            toast.dismiss("wishlist-status");
            toast.info("Removed from wishlist", {autoClose: 1500, toastId: "wishlist-status"});  
            return data 
        } catch (error) {
            console.log("error: ", error);
            return error
        }  
}


export const checkoutApi = async (obj)=>{
    console.log("api hit");
    const formData = new FormData();
    formData.append("product name", "mobile");
    try {
    
        await axios.post(`${Url}/payment`, obj) 
        toast.success("Added to Wishlist",  {autoClose: 1500,})
        return true
    } catch (error) {  
        console.log("api payment error", error);
        return error;

        
    }
}
 







export const googleSignup = async ()=>{
    try {
        await axios.post(`${Url}/user/googleauth`, data) 
        console.log("google signup function called");

    } catch (error) {
        console.log("error: ", error);
    }
}
