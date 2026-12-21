import butterfly from '@/assets/images/journey/butterfly.webp'
import butterflyMobile from '@/assets/images/journey/butterfly-mobile.webp'
import butterflyThumb from '@/assets/images/journey/butterfly-thumb.webp'
import crescent from '@/assets/images/journey/crescent.webp'
import crescentMobile from '@/assets/images/journey/crescent-mobile.webp'
import crescentThumb from '@/assets/images/journey/crescent-thumb.webp'
import nebula from '@/assets/images/journey/nebula.webp'
import nebulaMobile from '@/assets/images/journey/nebula-mobile.webp'
import nebulaThumb from '@/assets/images/journey/nebula-thumb.webp'
import whirlpool from '@/assets/images/journey/whirlpool.webp'
import whirlpoolMobile from '@/assets/images/journey/whirlpool-mobile.webp'
import whirlpoolThumb from '@/assets/images/journey/whirlpool-thumb.webp'
import earth from '@/assets/images/sunrise.webp'
import moon from '@/assets/images/journey/moon.webp'
import mars from '@/assets/images/journey/mars.webp'
import jupiter from '@/assets/images/journey/jupiter.webp'
import saturn from '@/assets/images/journey/saturn.webp'
import earthThumb from '@/assets/images/journey/earth-thumb.webp'
import moonThumb from '@/assets/images/journey/moon-thumb.webp'
import marsThumb from '@/assets/images/journey/mars-thumb.webp'
import jupiterThumb from '@/assets/images/journey/jupiter-thumb.webp'
import saturnThumb from '@/assets/images/journey/saturn-thumb.webp'

export const destinations = {
  earth: { name: 'Earth', title: 'Orbital Sunrise', image: earth, thumb: earthThumb },
  moon: { name: 'Moon', title: 'Lunar Silence', image: moon, thumb: moonThumb },
  mars: { name: 'Mars', title: 'Crimson Horizon', image: mars, thumb: marsThumb },
  jupiter: { name: 'Jupiter', title: 'Giant Storm', image: jupiter, thumb: jupiterThumb },
  saturn: { name: 'Saturn', title: 'Rings of Eternity', image: saturn, thumb: saturnThumb },
  nebula: { name: 'Nebula', title: 'Cosmic Bloom', image: nebula, mobile: nebulaMobile, thumb: nebulaThumb },
  crescent: {
    name: 'Crescent', galleryName: 'Crescent Nebula', title: 'NGC 6888', image: crescent, mobile: crescentMobile, thumb: crescentThumb,
  },
  butterfly: {
    name: 'Butterfly', galleryName: 'Butterfly Nebula', title: 'NGC 6302',
    image: butterfly, mobile: butterflyMobile, thumb: butterflyThumb,
  },
  whirlpool: {
    name: 'Whirlpool', galleryName: 'Whirlpool Galaxy', title: 'M51',
    image: whirlpool, mobile: whirlpoolMobile, thumb: whirlpoolThumb,
  },
}
