import TaxNote from '../Parts/TaxNote'
import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Photo from './Photo'
import useAddToCart, { priceOf, wasPriceOf, rupees } from './useAddToCart'
import AddedPanel from './AddedPanel'
import Heart from './Heart'
import useWishlist from './useWishlist'
import { themeFor, shortName } from './themes'
import { CLOUD, SCENES } from './scenes'
import createTune from './music'
import NameForm from './NameForm'
import NightPage from './NightPage'
import { GREETINGS, partOfDay } from '../../utils/daytime'
import { loadName, rhymeFor, saveName } from '../../utils/childName'
import './storybook.css'

const Scene = ({ index, mirrored }) => (
  <div className={mirrored ? 'sb-mirror' : undefined}>
    <svg className="sb-scene" viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SCENES[index] }} />
  </div>
)

// Balloons drifting up behind the glass card.
const BALLOONS = [['#E8907C', 10, 52, 9, -1], ['#3D6890', 30, 38, 12, -7], ['#F2B632', 52, 60, 10, -4], ['#8FB06A', 72, 44, 11, -9], ['#9A86C8', 86, 34, 13, -2], ['#E8907C', 42, 30, 14, -11]]
const Balloons = () => (
  <div className="sb-balloons" aria-hidden="true">
    {BALLOONS.map(([colour, left, size, time, delay], i) => (
      <svg key={i} viewBox="0 0 40 70" style={{ left: left + '%', width: size, animationDuration: time + 's', animationDelay: delay + 's' }}>
        <path d="M20 46q-6 10 1 22" fill="none" stroke="#8A5A2B" strokeWidth="1" />
        <ellipse cx="20" cy="24" rx="17" ry="21" fill={colour} />
        <path d="M17 45h6l-3-3z" fill={colour} />
        <ellipse cx="13" cy="16" rx="4" ry="7" fill="#FFFFFF" opacity=".5" />
      </svg>
    ))}
  </div>
)

export const CloudClip = () => (
  <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
    <clipPath id="sb-cloud" clipPathUnits="objectBoundingBox"><path transform="scale(.01)" d={CLOUD} /></clipPath>
  </svg>
)

export const Window = ({ product, className = '', width = 640, load = true, alt }) => (
  <div className={`sb-win ${className}`}>
    <div className="sb-wm">{load && <Photo className="sb-pic" src={product.images?.[0]} width={width} alt={alt ?? product.productName} />}</div>
    <svg viewBox="-3 -3 106 106" preserveAspectRatio="none" aria-hidden="true">
      <path d={CLOUD} fill="none" stroke="#FFF7E2" strokeWidth="4.4" />
      <path d={CLOUD} fill="none" stroke="#B5813F" strokeWidth=".7" strokeDasharray="2.2 1.8" />
    </svg>
  </div>
)

// React 18 needs a string here; React 19 needs a boolean.
const Glyph = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)

const INERT = React.version.startsWith('18') ? '' : true
const productPath = product => `/productview/${product.slug}/${product._id}`
const FLAGS = ['#F2B632', '#7FA9C4', '#E8907C', '#A9C47F', '#FFF3D6', '#B39DDB']

export default function Storybook({ products }) {
  const [page, setPage] = useState(0)
  const [playing, setPlaying] = useState(true)
  const hovering = useRef(false)
  const touchX = useRef(0)
  const { add, added, close } = useAddToCart()
  const wishlist = useWishlist()
  const minis = useRef(null)
  const room = useRef(null)
  const stage = useRef(null)
  const [child, setChild] = useState(loadName)
  const [muted, setMuted] = useState(() => localStorage.getItem('toynique-music') === 'off')
  const [paused, setPaused] = useState(false)
  const [audible, setAudible] = useState(false) // false until the browser lets sound through
  const [inView, setInView] = useState(true)
  const tune = useRef(null)
  if (!tune.current) tune.current = createTune(setAudible)
  // The music belongs to the turning pages: on unless muted, paused or out of sight.
  const wanted = !muted && !paused && inView
  const sounding = wanted && audible
  const toggleMusic = () => {
    localStorage.setItem('toynique-music', sounding ? 'off' : 'on')
    if (sounding) { setMuted(true); tune.current.stop(); return }
    setMuted(false)
    setPaused(false)
    tune.current.start() // straight from the tap, which is what lets a phone play sound
  }

  const ordered = [...products].sort((a, b) => themeFor(a).index - themeFor(b).index)
  const count = ordered.length
  const last = count + 1
  const at = Math.min(page, last)
  // A new name is shown on the cover for a moment before the book opens.
  const hold = useRef(null)
  const stopHold = () => clearTimeout(hold.current)
  useEffect(() => stopHold, [])
  const to = next => { stopHold(); setPage(Math.max(0, Math.min(last, next))); setPlaying(false) }

  useEffect(() => {
    if (!playing || added) return undefined
    const timer = setInterval(() => {
      if (!hovering.current && !document.hidden) setPage(current => current >= last ? 0 : current + 1)
    }, 5000)
    return () => clearInterval(timer)
  }, [playing, added, last])

  useEffect(() => {
    const watcher = window.IntersectionObserver && new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 })
    if (watcher && room.current) watcher.observe(room.current)
    return () => { watcher?.disconnect(); tune.current.close() }
  }, [])
  useEffect(() => {
    if (!wanted) { tune.current.stop(); return undefined }
    const sync = () => { if (document.hidden) tune.current.stop(); else tune.current.start() }
    sync()
    // Browsers hold sound back until the visitor first touches the page, so try again then.
    const touch = event => { if (!document.hidden && !event.target.closest?.('.sb-tunebtn, .sb-play')) tune.current.start() }
    const gestures = ['click', 'touchend', 'keydown']
    gestures.forEach(type => document.addEventListener(type, touch))
    document.addEventListener('visibilitychange', sync)
    return () => {
      gestures.forEach(type => document.removeEventListener(type, touch))
      document.removeEventListener('visibilitychange', sync)
    }
  }, [wanted])
  useEffect(() => { tune.current.turn() }, [at])

  // On phones the toy buttons are one scrolling row: keep the open one in view.
  useEffect(() => {
    const row = minis.current
    const button = row?.children[at - 1]
    if (button) row.scrollTo?.({ left: button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' })
  }, [at])

  // The tap leaves the pointer over the book; that must not hold the pages still.
  const openBook = () => { stopHold(); hovering.current = false; setPage(1); setPlaying(true); setPaused(false) }
  const addAndPause = product => { setPlaying(false); add(product) }
  // Naming the child shows the name on the cover, then opens the book at the first friend.
  const nameChild = name => {
    stopHold()
    saveName(name)
    setChild(name)
    if (!name) return
    setPage(0)
    setPlaying(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    hold.current = setTimeout(openBook, 3500)
  }
  // The shelf blocks spell the toy on the open page, and the child's name before and after.
  // Only fetch photos for the pages near the open one.
  const near = leaf => Math.abs(leaf - at) <= 2

  const cover = (
    <div className="sb-paper sb-coverface">
      <div className="sb-stitch" />
      <img src="/assets/img/logo-dark.png" alt="Toynique™, thoughtfully crafted toys" style={{ position: 'absolute', left: '24%', top: '9%', width: '52%' }} />
      <h1 className="sb-title">{child ? `${child}’s world` : 'A little world'}<br />of big cuddles</h1>
      <div className="sb-peekbox"><Window product={ordered[Math.min(5, count - 1)]} className="sb-full" alt="" /></div>
      <svg className="sb-hill" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 55C70 10 140 30 200 62S330 22 400 44V120H0Z" fill="#A9C47F" />
        <path d="M0 92C90 55 160 80 230 94S340 64 400 80V120H0Z" fill="#8FB06A" />
      </svg>
      <button type="button" className="sb-tab sb-big sb-openbtn" onClick={openBook}>Open the book</button>
    </div>
  )

  const leftPage = leaf => {
    const product = ordered[leaf]
    const theme = themeFor(product)
    return (
      <div className="sb-paper">
        <Scene index={theme.index} />
        <div className="sb-winwrap"><Window product={product} className="sb-full" load={near(leaf)} /></div>
        <div className="sb-nametag">{shortName(product)}{theme.animal && ` the ${theme.animal}`}</div>
      </div>
    )
  }

  const rightPage = leaf => {
    const product = ordered[leaf - 1]
    const theme = themeFor(product)
    const soldOut = !(product.totalProduct > 0)
    const rhyme = rhymeFor(theme, child)
    return (
      <div className="sb-paper">
        <Scene index={theme.index} mirrored />
        <Balloons />
        <div className="sb-card">
          <Window product={product} className="sb-phonewin" load={near(leaf)} />
          <h2 className="sb-h">{child ? `${child}, meet ${shortName(product)}` : `Meet ${shortName(product)}`}</h2>
          {theme.rhyme.length > 0 && <p className="sb-rhyme">{rhyme[0]}<br />{rhyme[1]}</p>}
          <p className="sb-p">{theme.line}</p>
          <div className="sb-buy">
            <div className="sb-buy__price">
              <strong className="sb-price">{rupees(priceOf(product))}</strong>
              {wasPriceOf(product) && <span className="sb-mrp">{rupees(wasPriceOf(product))}</span>}
              <TaxNote />
            </div>
            <button type="button" className="sb-tab" style={{ background: theme.button }} disabled={soldOut} onClick={() => addAndPause(product)}>{soldOut ? 'Out of stock' : 'Add to cart'}</button>
            <Link className="sb-tab sb-more" to={productPath(product)}>Meet this friend</Link>
          </div>
        </div>
      </div>
    )
  }

  const closing = <NightPage name={child} />

  return (
    <div className="sb-root" onKeyDown={event => { if (event.key === 'ArrowRight') to(at + 1); if (event.key === 'ArrowLeft') to(at - 1) }}>
      <CloudClip />
      <div className="sb-room" ref={room}>
        <svg className="sb-bunting" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 8Q600 52 1200 8" stroke="#B5813F" strokeWidth="3" fill="none" />
          {Array.from({ length: 18 }, (_, i) => { const x = 20 + i * 66; return <path key={x} d={`M${x} ${10 + 22 * (1 - ((x - 600) / 600) ** 2)}l22 46 22-46Z`} fill={FLAGS[i % FLAGS.length]} /> })}
        </svg>
        <div className="sb-lamp" /><div className="sb-rug" />
        {count > 0 && <div className="sb-phoneshop">
          <Link className="sb-allpill" to="/products">
            <span className="sb-faces" aria-hidden="true">
              {ordered.slice(0, 3).map(toy => <span key={toy._id} style={{ background: themeFor(toy).tint }}><Photo src={toy.images?.[0]} width={256} alt="" /></span>)}
            </span>
            <b>Shop all toys</b>
            <i aria-hidden="true">&rsaquo;</i>
          </Link>
        </div>}
        <div className="sb-wrap" onTouchStart={event => { touchX.current = event.changedTouches[0].clientX; setPlaying(false) }} onFocus={() => setPlaying(false)}
          onTouchEnd={event => { const moved = event.changedTouches[0].clientX - touchX.current; if (Math.abs(moved) > 45) to(at + (moved < 0 ? 1 : -1)) }}>
          <div className="sb-stage" ref={stage} onMouseEnter={() => { hovering.current = true }} onMouseLeave={() => { hovering.current = false }}>
            <div className={`sb-intro ${at === 0 ? '' : 'sb-intro-off'}`} {...(at === 0 ? {} : { inert: INERT })}>
              <h1>Soft friends with stories to tell</h1>
              <p>Plush toys your little one can hug, name and grow up with. Made in India, for ages 12 months and up.</p>
              <div>
                <Link className="sb-tab sb-go" to="/products">Shop all toys</Link>
              </div>
              <NameForm id="sb-name-wide" name={child} onName={nameChild} />
            </div>
            <div className={`sb-book ${at === 0 ? 'sb-closed' : ''}`} style={{ transform: `translateX(${at === 0 ? '-25%' : '0%'})` }}>
              <div className="sb-cover-edge" style={{ left: at === 0 ? '49%' : '-1.4%', width: at === 0 ? '52.4%' : '102.8%' }} />
              <div className={`sb-base sb-time-${partOfDay(new Date().getHours())}`}>
                <div className="sb-paper sb-on" {...(at === last ? {} : { inert: INERT })}>
                  <h2 className="sb-h sb-gridh"><span className="sb-day-only">{child ? `Find ${child}’s cuddly friend` : 'Find your cuddly friend'}</span><span className="sb-night-only">{GREETINGS[partOfDay(new Date().getHours())].icon} {GREETINGS[partOfDay(new Date().getHours())].hello}, {child || 'little one'}</span></h2>
                  <div className="sb-grid">
                    {ordered.map((product, i) => (
                      <button type="button" key={product._id} className="sb-pick" style={{ background: themeFor(product).tint }} tabIndex={at === last ? 0 : -1} onClick={() => to(i + 1)}>
                        <span><Photo src={product.images?.[0]} width={256} /></span>{shortName(product)}
                      </button>
                    ))}
                    {/* The button takes the free places in the last row, so it can never sit on a toy. */}
                    <button type="button" className="sb-tab sb-restart" style={{ gridColumn: `span ${4 - (count % 4)}` }} tabIndex={at === last ? 0 : -1} onClick={() => to(0)}>Start again</button>
                  </div>
                </div>
              </div>
              {Array.from({ length: count + 1 }, (_, leaf) => {
                const turned = leaf < at
                return (
                  <div key={leaf} className={`sb-leaf ${turned ? 'sb-turned' : ''}`} style={{ transform: `rotateY(${turned ? '-180deg' : '0deg'})`, zIndex: turned ? leaf + 1 : 100 - leaf }}>
                    <div className={`sb-face sb-front ${leaf === at ? 'sb-on' : ''}`} {...(leaf === at ? {} : { inert: INERT })}>
                      {leaf === 0 ? cover : rightPage(leaf)}
                      <div className="sb-shade" style={{ opacity: turned ? 1 : 0 }} />
                    </div>
                    <div className={`sb-face sb-back ${leaf === at - 1 ? 'sb-on' : ''}`} {...(leaf === at - 1 ? {} : { inert: INERT })}>
                      {leaf < count ? leftPage(leaf) : closing}
                      <div className="sb-shade" style={{ opacity: turned ? 0 : 1 }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
        <div className="sb-minis" ref={minis}>
          {ordered.map((product, i) => (
            <button type="button" key={product._id} className="sb-mini" aria-label={`Turn to ${shortName(product)}`} onClick={() => to(i + 1)}
              style={{ borderColor: themeFor(product).button, transform: at === i + 1 ? 'translateY(-14px) scale(1.2)' : 'none' }}>
              <Photo src={product.images?.[0]} width={256} />
            </button>
          ))}
        </div>
        <div className="sb-bar sb-controls">
          <button type="button" className="sb-round" aria-label="Previous page" onClick={() => to(at - 1)} disabled={at === 0}><Glyph d="M15 5l-7 7 7 7" /></button>
          <div className="sb-progress">
            <span aria-live="polite" className="sb-label">{at === 0 ? 'Cover' : at === last ? 'All friends' : `${shortName(ordered[at - 1])}, ${at} of ${count}`}</span>
            <div className="sb-dots">
              {ordered.map((product, i) => (
                <button type="button" key={product._id} aria-label={`Turn to ${shortName(product)}`} aria-current={at === i + 1 ? 'page' : undefined} onClick={() => to(i + 1)} />
              ))}
            </div>
          </div>
          <button type="button" className="sb-round sb-tunebtn" aria-label={sounding ? 'Mute music' : 'Unmute music'} title={sounding ? 'Mute music' : 'Play music'} onClick={toggleMusic}>
            <Glyph d={sounding ? 'M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19.5 6a9 9 0 0 1 0 12' : 'M4 9h4l5-4v14l-5-4H4zM17 9.5l5 5M22 9.5l-5 5'} />
          </button>
          <button type="button" className="sb-round sb-play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => { setPaused(playing); setPlaying(!playing) }}><Glyph d={playing ? "M9 6v12M15 6v12" : "M8 5l11 7-11 7z"} /></button>
          <button type="button" className="sb-round sb-next" aria-label="Turn page" onClick={() => to(at + 1)} disabled={at === last}><Glyph d="M9 5l7 7-7 7" /></button>
        </div>
        <div className="sb-narrowname"><NameForm id="sb-name-narrow" name={child} onName={nameChild} /></div>
        <div className="sb-skip"><Link className="sb-tab sb-more" to="/products">Shop all toys</Link></div>
      </div>

      <section className="sb-shop" id="shop-all">
        <h2 className="sb-shoph">Take a friend home</h2>
        <div>
          {ordered.map(product => {
            const theme = themeFor(product)
            return (
              <div key={product._id} className="sb-cell">
              <Link to={productPath(product)} className="sb-item">
                <span style={{ background: theme.tint }}><span><Photo src={product.images?.[0]} width={640} alt={product.altTag || product.productName} loading="lazy" /></span></span>
                <strong>{shortName(product)}</strong>{theme.animal && <em>the {theme.animal}</em>}<b>{rupees(priceOf(product))}</b><TaxNote />
              </Link>
              <div className="sb-acts">
                <button type="button" className="sb-tab sb-go sb-quick" disabled={!(product.totalProduct > 0)} onClick={() => addAndPause(product)}>
                  {product.totalProduct > 0 ? <>Add to cart<span className="sb-sr"> {shortName(product)}</span></> : 'Out of stock'}
                </button>
                {product.totalProduct > 0 && <Link className="sb-tab sb-more sb-quick" to={localStorage.getItem('usertoken') && localStorage.getItem('userdata') ? `/quick-buy/${product._id}` : `/checkout?productId=${product._id}`}>Buy now<span className="sb-sr"> {shortName(product)}</span></Link>}
              </div>
              <Heart saved={wishlist.isSaved(product._id)} name={shortName(product)} disabled={wishlist.busy} onClick={() => wishlist.toggle(product._id)} />
              </div>
            )
          })}
        </div>
      </section>
      <AddedPanel product={added} onClose={close} />
    </div>
  )
}
