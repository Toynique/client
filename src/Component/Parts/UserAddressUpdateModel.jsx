
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import '../Cart/checkout.css';
import { Url } from '../../url/url'; 
import { toast } from 'react-toastify'; 
import { adduser } from '../../redux/slice/user';


const UserAddressUpdateModel = ({ show, handleClose, onAddAddress, onEditAddress }) => { 
    const [address, setAddress] = useState() 
    const dispatch = useDispatch()
    const user = useSelector(store=>store.user[0]) 
    const addressAllData = useSelector(store=>store.address.data)

     
    const updateAddressFunc = () => {
      try {
        const storedUser = JSON.parse(localStorage.getItem('userdata') || 'null');
        setAddress((Array.isArray(addressAllData) ? addressAllData : []).find(data => data._id === storedUser?.address));
      } catch { setAddress(undefined); }
    }
    const changeAddressFunc = async(addressValue) => {
      try {
        const token = localStorage.getItem('usertoken');
        if (!token || !user?._id) throw new Error('Please sign in again to continue.');
        const { status, data } = await axios.post(`${Url}/user/updateAddress`, { userId: user._id, addressId: addressValue._id }, { headers: { Authorization: `Bearer ${token}` } });
        if (status !== 200 || !data?._id) throw new Error('Address change not confirmed.');
        localStorage.setItem('userdata', JSON.stringify(data));
        dispatch(adduser(data));
        setAddress(addressValue);
        toast.success('Address Changed', { autoClose: 1500 });
        handleClose();
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Unable to update address.');
      }
    }

    useEffect(()=>{ 
        updateAddressFunc()
    }, [user, addressAllData])
  const list = Array.isArray(addressAllData) ? addressAllData : []
  return (
    <Modal show={show} onHide={handleClose} className="tn-address tn-choose" fullscreen="sm-down" scrollable centered>
      <Modal.Header closeButton>
        <Modal.Title as="h2">Choose delivery address</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {list.length === 0 && <p>No address saved yet.</p>}
        <div className="co-options" role="radiogroup" aria-label="Saved addresses">
          {list.map(item => {
            const current = address?._id === item._id
            return (
              <div key={item._id} className="co-address">
                <label className="co-option">
                  <input type="radio" name="addressSelect" checked={current} onChange={() => changeAddressFunc(item)} onClick={() => current && handleClose()} />
                  <span>
                    <b>{item.receiver}</b>
                    <span>{[item.address, item.city, item.state, item.pincode].filter(Boolean).join(', ')}</span>
                    <span>Phone {[item.primaryNumber, item.secondaryNumber].filter(Boolean).join(', ')}</span>
                    {current && <em>Delivering here</em>}
                  </span>
                </label>
                {onEditAddress && <button type="button" className="co-edit" aria-label={`Edit address of ${item.receiver}`} onClick={() => { handleClose(); onEditAddress(item) }}>Edit</button>}
              </div>
            )
          })}
        </div>
        {onAddAddress && <button type="button" className="co-add" onClick={() => { handleClose(); onAddAddress() }}>+ Add a new address</button>}
      </Modal.Body>
    </Modal>
  );
};

export default UserAddressUpdateModel;
