import { GraduationCap, Stethoscope, ShoppingBag, Train, Briefcase } from 'lucide-react'


export const project = {
  name: 'Sri Nandana Paradise',

  // Complete Project Address
  address:
    'Sy No. 5/10, Katha No. 458/20/5/10, Andapura Village, Attibele Hobli, Anekal, Bengaluru Urban, Karnataka - 560099',

  // Google Maps Search
  mapQuery:
    'Sri Nandana Paradise, Andapura Village, Attibele Hobli, Anekal, Bengaluru',

  // Contact Details
  phone: '+91-9066663333',
  whatsapp: '+91-9066663333',
  email: 'Srinandanaparadise@gmail.com',
}

export const cats = {
  Education: { icon: GraduationCap },
  Health: { icon: Stethoscope },
  Shopping: { icon: ShoppingBag },
  Transit: { icon: Train },
  Work: { icon: Briefcase },
}

// km = distance, mins = drive time, angle = map par disha (sirf schematic, asli direction nahi)
export const places = [
  { id: 'p1', name: 'International School', cat: 'Education', km: 1.5, mins: 5, angle: 20 },
  { id: 'p2', name: 'Engineering College', cat: 'Education', km: 6, mins: 15, angle: 300 },
  { id: 'p3', name: 'Multispeciality Hospital', cat: 'Health', km: 2.5, mins: 8, angle: 85 },
  { id: 'p4', name: 'Clinic & Pharmacy', cat: 'Health', km: 0.8, mins: 3, angle: 200 },
  { id: 'p5', name: 'Shopping Mall', cat: 'Shopping', km: 4, mins: 12, angle: 140 },
  { id: 'p6', name: 'Supermarket', cat: 'Shopping', km: 1, mins: 4, angle: 250 },
  { id: 'p7', name: 'Metro / Railway Station', cat: 'Transit', km: 5, mins: 14, angle: 330 },
  { id: 'p8', name: 'Main Highway', cat: 'Transit', km: 1.8, mins: 6, angle: 170 },
  { id: 'p9', name: 'IT Tech Park', cat: 'Work', km: 7, mins: 20, angle: 60 },
  { id: 'p10', name: 'Business District', cat: 'Work', km: 9.5, mins: 28, angle: 110 },
]

export const filters = ['All', ...Object.keys(cats)]