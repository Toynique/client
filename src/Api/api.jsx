import React from 'react'
import axios from "axios";
import Swal from 'sweetalert2';
import { useNavigate } from "react-router-dom";  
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
export const userAccountVerify = async(id)=>{
    try {
        const response = await axios.post(`${Url}/user/verify-account/${id}`, {"isVerify" : 1})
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



const customerAuthConfig = () => {
    const token = localStorage.getItem("usertoken")
    if (!token) {
        const error = new Error("Please sign in to continue.")
        error.status = 401
        throw error
    }
    return { headers: { Authorization: `Bearer ${token}` } }
}

export const removeCartProduct = async (cartId) => {
    const response = await axios.delete(`${Url}/cart/remove/${cartId}`, customerAuthConfig())
    toast.info("Product Removed", {autoClose: 1500})
    return response
}

export const addCartApi = async (userId, productId) => {
    const response = await axios.post(`${Url}/cart/add`, {productId, userId}, customerAuthConfig())
    toast.success("added to Cart", {autoClose: 1500})
    return response
}

export const productQuantityCart = async (cartId, quantity) => {
    const response = await axios.put(`${Url}/cart/quantity/${cartId}`, {quantity}, customerAuthConfig())
    return response
}

export const addWishlistApi = async (userId, productId) => {
    const response = await axios.post(`${Url}/wishlist/add`, {productId, userId}, customerAuthConfig())
    toast.success("Added to Wishlist", {autoClose: 1500})
    return response
}

export const removeWishlist = async (wishlistId) => {
    const response = await axios.delete(`${Url}/wishlist/remove/${wishlistId}`, customerAuthConfig())
    toast.info("Product Removed", {autoClose: 1500})
    return response
}

export const checkoutApi = async (obj)=>{
    
    const formData = new FormData();
    formData.append("product name", "mobile");
    try {
    
        await axios.post(`${Url}/payment`, obj) 
        toast.success("Added to Wishlist",  {autoClose: 1500,})
        return true
    } catch (error) {  
        console.error('Payment request failed:', { status: error?.response?.status || error?.status || 'unknown' });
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
