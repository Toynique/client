import TaxNote from '../Parts/TaxNote'
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Rating from "@mui/material/Rating";
import ProductDetailCollapse from "../Parts/ProductDetailCollapse";
import { productParagraphs } from '../../utils/productText';
import Navbar from "../Header/Navbar";
import Footer from "../Footer/Footer";
import { useSelector } from "react-redux";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { BeatLoader } from "react-spinners";
import axios from "axios";
import { Url } from "../../url/url";

import useAddToCart, { priceOf, wasPriceOf, rupees, isSignedIn } from "../Storybook/useAddToCart";
import AddedPanel from "../Storybook/AddedPanel";
import { CloudClip, Window } from "../Storybook/Storybook";
import SizeGuide from "../Storybook/SizeGuide";
import BoxPanel from "../Storybook/BoxPanel";
import { helloCard } from "../Storybook/helloCards";
import Photo from "../Storybook/Photo";
import { themeFor, shortName } from "../Storybook/themes";
import { SCENES } from "../Storybook/scenes";
import "../Storybook/storybook.css";

const ProductView = () => {
  const navigate = useNavigate();
  const productAllData = useSelector((store) => store.product.data);
  const { productId } = useParams();
  const [product, setProduct] = useState();
  const [rating, setRating] = useState([]);

  const productShowFunc = async () => {
    setRating([]);
    const products = Array.isArray(productAllData) ? productAllData : [];
    if (products.length === 0) return;

    const data = products.find(item => item._id === productId);
    setProduct(data);
    if (!data) return;

    try {
      const responseRating = await axios.get(`${Url}/api/rating/productrating?productId=${data._id}`);
      setRating(Array.isArray(responseRating.data) ? responseRating.data : []);
    } catch (error) {
      // Product details remain usable when the optional reviews service is unavailable.
      setRating([]);
    }
  };
  useEffect(() => {
    productShowFunc();
  }, [productAllData, productId]);

  const { add, added, close } = useAddToCart();
  const [view, setView] = useState(0);
  useEffect(() => { setView(0); close(); }, [productId]);

  useEffect(() => {
    if (!product) return undefined;
    const description = document.querySelector('meta[name="description"]');
    const previous = [document.title, description?.content];
    document.title = `${product.productName} | Soft toy in a gift box | Toynique™`;
    const about = productParagraphs(product).join(' ');
    if (description && about) description.content = `${product.productName} soft toy in a gift box with a lullaby inside. Ages 12 months and up. ${about}`;
    return () => { document.title = previous[0]; if (description) description.content = previous[1]; };
  }, [product]);

  const buyNow = async () => {
    if (!isSignedIn()) return navigate(`/checkout?productId=${product._id}`);
    if (await add(product)) navigate('/cart');
  };

  const theme = product ? themeFor(product) : null;
  const name = product ? shortName(product) : '';
  const photos = product?.images || [];
  const soldOut = !(product?.totalProduct > 0);
  const size = product?.productSize;
  const sizeText = size ? [size.height, size.width, size.depth].filter(value => value !== undefined && value !== null && value !== "").join(" × ") : "";
  const height = Number(size?.height);
  const friends = (Array.isArray(productAllData) ? productAllData : []).filter(item => item._id !== productId).slice(0, 4);

  return (
    <>
      <ToastContainer autoClose={2500} pauseOnHover={false} pauseOnFocusLoss={false} />
      <Navbar />
      {product ? (
        <div className="sb-toy">
          <CloudClip />
          <div className="sb-toywrap">
            <p className="sb-back-link"><Link to="/">Back to the storybook</Link></p>
            <div className="sb-top">
              <div>
                <div className="sb-scenebox sb-on">
                  <svg className="sb-scene" viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SCENES[theme.index] }} />
                  <div className="sb-holder"><Window product={{ ...product, images: [photos[view] || photos[0]] }} className="sb-full" /></div>
                </div>
                {photos.length > 1 && <div className="sb-thumbs">
                  {photos.map((photo, i) => (
                    <button type="button" key={photo} className="sb-th" aria-label={`Show photo ${i + 1}`} aria-pressed={view === i} onClick={() => setView(i)} style={{ borderColor: view === i ? "#3D6890" : "#F1DFBE" }}>
                      <Photo src={photo} width={256} />
                    </button>
                  ))}
                </div>}
              </div>
              <div className="sb-info">
                <h1>{product.productName}</h1>
                {theme.rhyme.length > 0 && <p className="sb-rhyme">{theme.rhyme[0]}<br />{theme.rhyme[1]}</p>}
                <div className="sb-priceline">
                  <strong>{rupees(priceOf(product))}</strong>
                  {wasPriceOf(product) && <s>{rupees(wasPriceOf(product))}</s>}<TaxNote />
                </div>
                {product.mrp > 0 && <p className="sb-mrp-note">MRP {rupees(product.mrp)} (inclusive of all taxes)</p>}
                <p className="sb-note">Comes in a Cradle Cuddlers gift box, with a lullaby printed inside.</p>
                <div className="sb-actions">
                  <button type="button" className="sb-tab sb-go" disabled={soldOut} onClick={() => add(product)}>{soldOut ? "Out of stock" : "Add to cart"}</button>
                  {!soldOut && <button type="button" className="sb-tab sb-more" onClick={buyNow}>Buy now</button>}
                </div>
                {!soldOut && product.totalProduct < 10 && <p>Limited stock: {product.totalProduct} left</p>}
                <p className="sb-note"><strong>Cash on delivery</strong> or pay online with Razorpay. <Link to="/shipping-policy">Delivery</Link> and <Link to="/refund-cancellation">returns</Link>.</p>
                {productParagraphs(product).map(text => <p key={text}>{text}</p>)}
              </div>
            </div>

            <div className="sb-two">
              <div className="sb-card sb-panel">
                <h2>All about {name}</h2>
                {sizeText && <p className="sb-row"><strong>Size</strong><span>{sizeText} {size.measurement}</span></p>}
                {/* From the Toynique catalogue and the safety tag sewn on the toy. */}
                <p className="sb-row"><strong>Age</strong><span>12 months and up</span></p>
                <p className="sb-row"><strong>Filling</strong><span>Soft plush and beans, with the beans held in a net mesh</span></p>
                <p className="sb-row"><strong>Quantity</strong><span>1 plush toy</span></p>
                {product.sku && <p className="sb-row"><strong>Model number</strong><span>{product.sku}</span></p>}
                {product.batch && <p className="sb-row"><strong>Batch number</strong><span>{product.batch}</span></p>}
                <p className="sb-row"><strong>Made in</strong><span>India</span></p>
                <p className="sb-row"><strong>Safety</strong><span>BIS certified to IS 9873 (Part 1), licence CM/L 8800110713</span></p>
                {/* From the pack tag, the same on every toy. */}
                <p className="sb-row"><strong>Care</strong><span>Dry clean only. Do not bleach, tumble dry or iron.</span></p>
                <ProductDetailCollapse product={product} />
                <details className="sb-maker">
                  <summary>Manufacturer details</summary>
                  <p className="sb-row"><strong>Manufactured by</strong><span>Think CMYK Studios, C-26, Sector 65, Noida, Uttar Pradesh 201301</span></p>
                  <p className="sb-row"><strong>Marketed by</strong><span>Rudved Enterprises (OPC) Private Limited, 9112A, Gaur City Mall, Sector 4, Greater Noida West, Uttar Pradesh</span></p>
                </details>
              </div>
              {helloCard(product) && <div className="sb-card sb-panel" style={{ textAlign: 'center' }}>
                <h2>{name}&#39;s own card</h2>
                {helloCard(product).map(line => <p key={line}>{line}</p>)}
              </div>}
              <BoxPanel />
              {size?.measurement === "cm" && height > 0 && <SizeGuide name={name} photo={photos[0]} centimetres={height} />}
            </div>
          <section>
            <div className="container">
              <div className="row">
                {rating.length > 0 &&
                  rating
                    .filter((item) => item.comment)
                    .slice(0, 8)
                    .map((ratingValue) => {
                      return (
                        <div
                          className="col-lg-3 col-md-4 col-sm-6 col-12 mb-2"
                          key={ratingValue._id || `${ratingValue.userName}-${ratingValue.comment}`}
                        >
                          <div className="border shadow p-3">
                            <div className="d-flex align-items-center justify-content-between gap-3 mb-2">
                              <p className="mb-0 fw-bold text-capitalize">
                                {ratingValue.userName}
                              </p>
                              <Rating
                                name="half-rating-read"
                                defaultValue={ratingValue.rating}
                                precision={0.5}
                                readOnly
                              />
                            </div>
                            <p>{ratingValue.comment}</p>
                          </div>
                        </div>
                      );
                    })}
              </div>
            </div>
          </section>
            {friends.length > 0 && <>
              <h2 className="sb-shoph sb-friendsh">{name}&#39;s friends</h2>
              <div className="sb-friends">
                {friends.map(friend => (
                  <Link key={friend._id} to={`/productview/${friend.slug}/${friend._id}`} className="sb-item">
                    <span style={{ background: themeFor(friend).tint }}><span><Photo src={friend.images?.[0]} width={640} alt={friend.productName} loading="lazy" /></span></span>
                    <strong>{shortName(friend)}</strong><b>{rupees(priceOf(friend))}</b><TaxNote />
                  </Link>
                ))}
              </div>
            </>}
          </div>
          <div className="sb-sticky">
            <div><strong>{rupees(priceOf(product))}</strong><span>{name}</span><TaxNote /></div>
            <button type="button" className="sb-tab sb-go" disabled={soldOut} onClick={() => add(product)}>{soldOut ? "Out of stock" : "Add to cart"}</button>
          </div>
          <AddedPanel product={added} onClose={close} />
        </div>
       ) : Array.isArray(productAllData) && productAllData.length > 0 ? (
        <div className="vh-100 d-flex flex-column align-items-center justify-content-center text-center px-3">
          <h2 className="toy-section-heading">We couldn't find that toy</h2>
          <p className="text-muted">It may have moved or is no longer available.</p>
          <Link to="/products" className="toy-home-primary">Explore all toys</Link>
        </div>
      ) : (
        <div className="vh-100 d-flex align-items-center justify-content-center">
          <BeatLoader />
        </div>
      )}

      <Footer />
    </>
  );
};

export default ProductView;
