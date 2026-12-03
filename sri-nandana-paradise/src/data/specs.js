import {
  Building2, Layers, Ruler, PaintRoller, LayoutGrid, DoorOpen, AppWindow,
  ChefHat, Zap, ShowerHead, Users, Droplets, Car, ArrowUpDown,
} from 'lucide-react'

// Content taken from the Sri Nandana Paradise e-brochure (specifications page).
export const specs = [
  {
    id: 'structure', title: 'Framed structure', icon: Building2,
    points: ['RCC framed structure designed for Zone II regulations.'],
  },
  {
    id: 'walls', title: 'Walls', icon: Layers,
    points: ['6" thick external walls and 4" thick internal walls of solid block masonry.'],
  },
  {
    id: 'plastering', title: 'Plastering', icon: Ruler,
    points: ['Double coat sponge finish for external walls.', 'Neeru finish for internal walls.'],
  },
  {
    id: 'painting', title: 'Painting', icon: PaintRoller,
    points: ['Asian Paints interior emulsion paint.', 'External Apex; enamel paint for grill and doors.'],
  },
  {
    id: 'flooring', title: 'Flooring', icon: LayoutGrid,
    points: [
      'Vitrified tiles in hall, dining, kitchen and all bedrooms.',
      'Anti-skid tiles in balcony and utility.',
    ],
  },
  {
    id: 'doors', title: 'Doors', icon: DoorOpen,
    points: [
      'Main door of teak wood frame with teak panelled door.',
      'All other doors are Red Sal wood frame with flush doors.',
    ],
  },
  {
    id: 'windows', title: 'Windows', icon: AppWindow,
    points: ['UPVC windows with 3-track and 2-track sliding.'],
  },
  {
    id: 'kitchen', title: 'Kitchen', icon: ChefHat,
    points: [
      'Steel sink on granite platform with 2 feet height dado above platform.',
      'Power point provision for drinking water purifier, refrigerator, cooking range and exhaust fan.',
    ],
  },
  {
    id: 'electrical', title: 'Electrical', icon: Zap,
    points: [
      'Provision for 1 AC point in the master bedroom.',
      'TV and telecom point in living room and master bedroom.',
      'Great White / Anchor / equivalent switches.',
    ],
  },
  {
    id: 'toilets', title: 'Toilets', icon: ShowerHead,
    points: [
      'Jacquar / equivalent hot and cold mixer in master bedroom.',
      'Glazed ceramic tiles, with wall tiles up to 7 feet height.',
      'Jacquar / equivalent sanitary fittings.',
      'EWC and wash basin in all toilets.',
    ],
  },
  {
    id: 'common', title: 'Common areas', icon: Users,
    points: [
      'Granite flooring for lobby and staircase.',
      'MS railings on all floors.',
      'Balcony SS grills with glass.',
    ],
  },
  {
    id: 'water', title: 'Water supply', icon: Droplets,
    points: ['24 hours water supply with sump and borewell facility.'],
  },
  {
    id: 'parking', title: 'Car parking', icon: Car,
    points: ['Spacious covered luxury car parking.'],
  },
  {
    id: 'lift', title: 'Lift', icon: ArrowUpDown,
    points: ['3 standard-make lifts.'],
  },
]
