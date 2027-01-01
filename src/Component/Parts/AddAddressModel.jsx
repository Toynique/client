import React, { useEffect, useRef, useState } from "react";
import { Button } from "react-bootstrap";
import axios from "axios";
import { Url } from "../../url/url";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import { addressdata } from "../../redux/slice/address";
import UpdateUser from "../Utils/UpdateUser";
import "../Cart/checkout.css";
import AddressSuggest from "./AddressSuggest";
import { placeFromPin } from "../../utils/pinLookup";
import { joinStreet } from "../../utils/placeAddress";
import { fullNumber, splitNumber } from "../../utils/dialCodes";
import { DIAL } from "../../utils/countryDial";

const defaultValueObj = {"country": { value: 'IN', label: 'India', code: '+91' }, nearBy : "", receiver : "", address : "",  state : "", city : "", pincode : "",  primaryNumber : "", secondaryNumber : "" 
}

// A saved address, as the form needs it (every field a string).
const formFrom = saved => {
  const values = Object.fromEntries(Object.entries(defaultValueObj).map(([key, blank]) =>
    [key, key === 'country' ? saved.country || blank : String(saved[key] ?? '')]))
  return { ...values, _id: saved._id }
}

// With `editing` set, the window changes that saved address; without it, it adds a new one.
const AddAddressModel = ({ show, handleClose, editing }) => {
    const dispatch = useDispatch()

    const [inputValue, setInputValue] = useState(() => editing ? formFrom(editing) : defaultValueObj)
    // Flat and building have their own boxes; they are saved as the start of the one address line.
    const [home, setHome] = useState({ flat: '', building: '' })
    const homeHandle = e => setHome({ ...home, [e.target.name]: e.target.value })
    // the PIN code Google filled in along with a city: the PIN lookup must not replace that city
    const googlePin = useRef('')
    // where the picked area is on the map, so that landmarks near it are suggested first
    const [near, setNear] = useState()
    const [missing, setMissing] = useState(false)
    const box = useRef(null)
    // the form opens on the page itself: bring it into view
    useEffect(() => { if (show) box.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, [show])
    // the second number may be from any country; the first stays Indian for the courier
    const [otherCountry, setOtherCountry] = useState(() => splitNumber(DIAL, editing?.secondaryNumber)[0])
    const [otherNumber, setOtherNumber] = useState(() => splitNumber(DIAL, editing?.secondaryNumber)[1])
    // an address being edited keeps its saved city and state until the PIN code is changed
    const savedPin = editing ? String(editing.pincode ?? '') : ''
  const allStateArr = [
    "Andaman and Nicobar Islands",
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chandigarh",
    "Chhattisgarh", 
    "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jammu and Kashmir",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Ladakh",
    "Lakshadweep",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Puducherry",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal", 
  ];
  // Six digits of an Indian PIN code fill in city and state. Both stay editable.
  const pin = inputValue.country.value === 'IN' && /^[1-9][0-9]{5}$/.test(inputValue.pincode) ? inputValue.pincode : ''
  useEffect(() => {
    if (!pin || pin === savedPin || pin === googlePin.current) return
    const stop = new AbortController()
    fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: stop.signal })
      .then(res => res.json())
      .then(reply => {
        const place = placeFromPin(reply, allStateArr)
        if (place) setInputValue(now => ({ ...now, city: place.city, state: place.state || now.state }))
      })
      .catch(() => {})
    return () => stop.abort()
  }, [pin])

  // only what Google knows replaces what is already in the form
  const filled = found => Object.fromEntries(Object.entries(found).filter(([, value]) => value))
  const inputHandle = (e)=>{
    const name = e.target.name;
    const value = e.target.value; 
    setInputValue({...inputValue, [name]: value});
  }
  const submitAddress = async(e)=>{
    e.preventDefault()
    setMissing(false)
    // a box holding only spaces passes the browser's own check
    const blank = [inputValue.receiver, inputValue.address, inputValue.city].some(value => !String(value || '').trim()) || (!editing && !home.flat.trim())
    if (blank) return setMissing(true)
    let userData =  localStorage.getItem('userdata')
    userData = await JSON.parse(userData) 
    try {
        if(userData){ 
        const token = localStorage.getItem("usertoken");
        if (!token) throw new Error("Please sign in again to continue.");
        const response = await axios.post(`${Url}/api/address`, {...inputValue, secondaryNumber: fullNumber(DIAL, otherCountry, otherNumber), userId : userData._id, address: joinStreet(home.flat, home.building, inputValue.address) }, { headers: { Authorization: `Bearer ${token}` } }) 
        Swal.fire({
            position: "top-end",
            icon: "success",
            title: editing ? "Address updated" : "Address saved",
            showConfirmButton: false,
            timer: 1500
          });
        }
        setInputValue(defaultValueObj)
        setHome({ flat: '', building: '' })
        googlePin.current = ''
        setOtherCountry('IN')
        setOtherNumber('')
        UpdateUser()
        dispatch(addressdata(userData._id))
        handleClose()
    } catch (error) {
        console.log(error);
        Swal.fire({
            position: "top-end",
            icon: "error",
            title: "Could not save the address",
            showConfirmButton: false,
            timer: 1500
          });
    }
    // console.log("Add Address submit function", inputValue);
  }

  if (!show) return null
  return (
    <section className="tn-address tn-address-inline" ref={box} aria-label={editing ? 'Edit address' : 'New delivery address'}>
      <div className="modal-content">
      <div className="modal-header">
        <h2 className="modal-title">{editing ? 'Edit address' : 'New delivery address'}</h2>
        <button type="button" className="btn-close" aria-label="Cancel" onClick={handleClose} />
      </div>
      <form className="tn-address-form" onSubmit={submitAddress} onInvalid={() => setMissing(true)}>
        <div className="modal-body">
          <p className="tn-address-note">Boxes marked <b>*</b> are needed to deliver your order.</p>
          {missing && <p className="tn-address-missing" role="alert">Please fill in every box marked * before saving.</p>}
          <label className="tn-half">Receiver’s name <b className="tn-req" aria-hidden="true">*</b>
            <input type="text" name="receiver" autoComplete="name" value={inputValue.receiver} onChange={inputHandle} required />
          </label>
          <div className="tn-field tn-half">
            <label htmlFor="tn-phone"><span>Delivery phone <b className="tn-req" aria-hidden="true">*</b> <small>(Indian number, for the courier)</small></span></label>
            <div className="tn-address-phone">
              <span className="tn-cc">+91</span>
              <input id="tn-phone" type="tel" name="primaryNumber" inputMode="numeric" autoComplete="tel-national" minLength={10} maxLength={10} pattern="[0-9]{10}" title="10 digits" value={inputValue.primaryNumber} onChange={inputHandle} required />
            </div>
          </div>
          <div className="tn-address-pair tn-home">
            <div className="tn-field">
              <label htmlFor="tn-flat"><span>Flat / house no.{!editing && <b className="tn-req" aria-hidden="true">*</b>}</span></label>
              <AddressSuggest value={home.flat} near={near} onPick={name => setHome(now => ({ ...now, flat: name }))} kind="name">
                {box => <input id="tn-flat" type="text" name="flat" autoComplete="address-line1" value={home.flat} onKeyDown={box.onKeyDown} onChange={e => { box.onInput(); homeHandle(e) }} required={!editing} />}
              </AddressSuggest>
            </div>
            <div className="tn-field">
              <label htmlFor="tn-building"><span>Floor / tower <small>(optional)</small></span></label>
              <AddressSuggest value={home.building} near={near} onPick={name => setHome(now => ({ ...now, building: name }))} kind="name">
                {box => <input id="tn-building" type="text" name="building" autoComplete="address-line2" value={home.building} onKeyDown={box.onKeyDown} onChange={e => { box.onInput(); homeHandle(e) }} />}
              </AddressSuggest>
            </div>
          </div>
          <div className="tn-field tn-street">
            <label htmlFor="tn-street">Society, street, area or sector <b className="tn-req" aria-hidden="true">*</b></label>
            <AddressSuggest value={inputValue.address} states={allStateArr} onPick={(found, spot) => { setNear(spot); googlePin.current = found.city ? found.pincode : ''; setInputValue(now => ({ ...now, ...filled(found) })) }}>
              {box => <textarea id="tn-street" name="address" rows={2} autoComplete="address-line3" value={inputValue.address} onKeyDown={box.onKeyDown} onChange={e => { box.onInput(); inputHandle(e) }} required />}
            </AddressSuggest>
          </div>
          <div className="tn-field tn-third tn-landmark">
            <label htmlFor="tn-landmark"><span>Landmark <small>(optional)</small></span></label>
            <AddressSuggest value={inputValue.nearBy} near={near} kind="name" onPick={name => setInputValue(now => ({ ...now, nearBy: name }))}>
              {box => <input id="tn-landmark" type="text" name="nearBy" autoComplete="off" value={inputValue.nearBy} onKeyDown={box.onKeyDown} onChange={e => { box.onInput(); inputHandle(e) }} />}
            </AddressSuggest>
          </div>
          <div className="tn-address-pair">
            <div className="tn-field">
              <label htmlFor="tn-pin"><span>Pincode <b className="tn-req" aria-hidden="true">*</b> <small>(fills city)</small></span></label>
              <AddressSuggest value={inputValue.pincode} states={allStateArr} near={near} onPick={found => { googlePin.current = found.city ? found.pincode : ''; setInputValue(now => ({ ...now, ...filled(found) })) }} kind="pin">
                {box => <input id="tn-pin" type="text" name="pincode" inputMode="numeric" autoComplete="postal-code" maxLength={6} pattern="[1-9][0-9]{5}" title="6-digit PIN code" value={inputValue.pincode} onKeyDown={box.onKeyDown} onChange={e => { box.onInput(); inputHandle(e) }} required />}
              </AddressSuggest>
            </div>
            <div className="tn-field">
              <label htmlFor="tn-city"><span>City <b className="tn-req" aria-hidden="true">*</b></span></label>
              <AddressSuggest value={inputValue.city} states={allStateArr} near={near} onPick={found => setInputValue(now => ({ ...now, ...filled(found) }))} kind="city">
                {box => <input id="tn-city" type="text" name="city" autoComplete="address-level2" value={inputValue.city} onKeyDown={box.onKeyDown} onChange={e => { box.onInput(); inputHandle(e) }} required />}
              </AddressSuggest>
            </div>
          </div>
          <label className="tn-third">State <b className="tn-req" aria-hidden="true">*</b>
            <select name="state" autoComplete="address-level1" value={inputValue.state} onChange={inputHandle} required>
              <option value="" disabled>Choose a state</option>
              {allStateArr.map(name => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <div className="tn-field tn-full tn-other">
            <label htmlFor="tn-other"><span>Another phone, any country <small>(optional)</small></span></label>
            <div className="tn-address-phone tn-address-phone--any">
              <select aria-label="Country code for the other phone" value={otherCountry} onChange={e => setOtherCountry(e.target.value)}>
                {DIAL.map(([code, , number, name]) => <option key={code} value={code}>+{number} {name}</option>)}
              </select>
              <input id="tn-other" type="tel" inputMode="numeric" minLength={otherCountry === 'IN' ? 10 : 4} maxLength={otherCountry === 'IN' ? 10 : 12} value={otherNumber} onChange={e => setOtherNumber(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <Button type="submit">{editing ? 'Save changes' : 'Save address'}</Button>
        </div>
      </form>
      </div>
    </section>
  );
};

export default AddAddressModel;
