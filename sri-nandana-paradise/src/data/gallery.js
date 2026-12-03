const B = import.meta.env.BASE_URL

// Jab bhi public/images me koi image replace karein, ye number badha dein
const V = '2'

const img = (name) => `${B}images/${name}?v=${V}`

export const categories = ['All', 'Exterior', 'Amenities', 'Gardens', 'Plan']

export const gallery = [
  { id: 'day', src: img('elevation-day.webp'), title: 'Designed for modern life', cat: 'Exterior', ratio: 'aspect-[4/5]', pos: '45% 50%' },
  { id: 'pool', src: img('amenities/pool.webp'), title: 'A place to pause & unwind', cat: 'Amenities', ratio: 'aspect-square', pos: '35% 50%' },
  { id: 'landscaped', src: img('amenities/garden.webp'), title: 'Landscaped garden spaces', cat: 'Gardens', ratio: 'aspect-[4/3]', pos: '50% 50%' },
  { id: 'night', src: img('elevation-night.webp'), title: 'A peaceful retreat, right at home', cat: 'Exterior', ratio: 'aspect-[3/4]', pos: '45% 50%' },
  { id: 'kids', src: img('amenities/kids-play.webp'), title: 'Kids’ play area for joyful moments', cat: 'Amenities', ratio: 'aspect-[4/3]', pos: '30% 50%' },
  { id: 'zen', src: img('amenities/zen.webp'), title: 'Zen garden', cat: 'Gardens', ratio: 'aspect-[4/5]', pos: '35% 50%' },
  { id: 'aerial', src: img('aerial.webp'), title: 'Surrounded by greenery', cat: 'Exterior', ratio: 'aspect-square', pos: '45% 50%' },
  { id: 'lawn', src: img('amenities/lawn.webp'), title: 'Garden courtyard', cat: 'Gardens', ratio: 'aspect-[4/3]', pos: '50% 50%' },
  { id: 'plan', src: img('site-plan.webp'), title: 'Ground floor plan', cat: 'Plan', ratio: 'aspect-[16/10]', pos: '50% 50%' },
]