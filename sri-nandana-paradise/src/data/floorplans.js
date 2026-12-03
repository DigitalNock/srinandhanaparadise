// All data below is taken from the Sri Nandana Paradise brochure (typical floor plans, pages 6-9).
// `at` = [x, y] position of the unit on its plan image (0-1). Used for hotspots + zoom focus.
// NOTE: the ids ("wing-1" etc.) are only used internally for image file names
// (public/images/plans/wing-1.webp ...). They are never shown on the website.

export const MAX_AREA = 1655
export const PLAN_RATIO = 1288 / 939 // wing-1/2/3.webp
export const ISO_RATIO = 901 / 1316 // isometric.webp

const parse = (rows) => rows.map((r) => r.split('|'))

// room layouts (plans 2 & 3 repeat the plan 1 layouts in the brochure)
const LAYOUT = {
  A: parse([
    `Master bedroom|11'6" × 14'0"`, `Bedroom 1|11'6" × 12'0"`, `Bedroom 2|10'0" × 12'0"`,
    `Living|11'6" × 15'0"`, `Dining|8'6" × 15'9"`, `Kitchen|8'0" × 10'6"`,
    `Utility|8'0" × 4'0"`, `Common toilet|8'0" × 5'0"`, `Balcony|8'9" × 4'0"`,
  ]),
  B: parse([
    `Master bedroom|11'6" × 13'0"`, `Bedroom|12'0" × 11'0"`, `Living|11'6" × 15'9"`,
    `Dining|12'9" × 8'0"`, `Kitchen|8'0" × 9'6"`, `Utility|4'0" × 9'6"`,
    `Attached toilet|4'6" × 9'9"`, `Common toilet|4'6" × 7'3"`,
    `Balcony 1|4'0" × 8'3"`, `Balcony 2|4'0" × 11'9"`,
  ]),
  C: parse([
    `Master bedroom|11'6" × 14'0"`, `Bedroom 1|11'6" × 13'0"`, `Bedroom 2|10'0" × 13'0"`,
    `Living|11'6" × 17'9"`, `Dining|8'6" × 14'9"`, `Kitchen|8'0" × 9'6"`,
    `Utility|8'0" × 4'0"`, `Common toilet|8'0" × 5'0"`, `Balcony|8'9" × 4'0"`,
  ]),
  D: parse([
    `Master bedroom|12'9" × 12'0"`, `Bedroom 1|12'9" × 12'6"`, `Bedroom 2|12'0" × 12'6"`,
    `Living|16'9" × 12'0"`, `Dining|8'0" × 8'3"`, `Kitchen|8'6" × 9'3"`,
    `Utility|8'6" × 4'0"`, `Common toilet|4'6" × 7'6"`, `Balcony|12'9" × 4'0"`,
  ]),
  E: parse([
    `Master bedroom|11'6" × 13'6"`, `Bedroom 1|11'6" × 12'0"`, `Bedroom 2|10'0" × 12'0"`,
    `Living|11'6" × 17'3"`, `Dining|8'0" × 9'6"`, `Kitchen|8'9" × 9'6"`,
    `Utility|8'9" × 4'0"`, `Dress|4'6" × 4'0"`, `Common toilet|8'0" × 5'0"`, `Balcony|8'3" × 4'0"`,
  ]),
  F: parse([
    `Master bedroom|13'0" × 12'0"`, `Bedroom 1|12'6" × 11'0"`, `Bedroom 2|12'0" × 11'0"`,
    `Living|13'0" × 11'6"`, `Dining|15'3" × 9'6"`, `Kitchen|10'0" × 8'9"`,
    `Utility|4'9" × 9'0"`, `Common toilet|5'6" × 7'6"`,
    `Balcony 1|5'0" × 11'9"`, `Balcony 2|4'0" × 13'0"`,
  ]),
  G: parse([
    `Master bedroom|12'0" × 12'6"`, `Bedroom|12'3" × 11'0"`, `Living|11'6" × 15'9"`,
    `Dining|8'0" × 9'0"`, `Kitchen|8'0" × 8'6"`, `Utility|8'0" × 4'0"`,
    `Attached toilet|4'6" × 7'6"`, `Balcony|8'3" × 4'0"`,
  ]),
  H: parse([
    `Master bedroom|11'6" × 13'6"`, `Bedroom 1|11'6" × 11'6"`, `Bedroom 2|10'0" × 11'6"`,
    `Living|11'6" × 16'9"`, `Dining|8'0" × 9'6"`, `Kitchen|8'9" × 9'0"`,
    `Utility|8'9" × 4'0"`, `Dress|4'6" × 4'0"`, `Common toilet|8'0" × 5'0"`,
  ]),
  I: parse([
    `Master bedroom|12'9" × 14'0"`, `Bedroom 1|11'0" × 11'0"`, `Bedroom 2|12'9" × 12'0"`,
    `Living / Dining|12'0" × 19'3"`, `Kitchen|12'0" × 9'6"`, `Utility|12'0" × 4'6"`,
    `Common toilet|4'6" × 8'3"`, `Balcony|4'0" wide`,
  ]),
  J: parse([
    `Master bedroom|12'9" × 13'0"`, `Bedroom 1|11'0" × 11'0"`, `Bedroom 2|12'9" × 12'0"`,
    `Living / Dining|12'0" × 20'3"`, `Kitchen|12'0" × 8'6"`, `Utility|12'0" × 4'6"`,
    `Balcony|13'0" × 4'0"`,
  ]),
}

const TWO_BHK = ['B', 'G']
const ISO_Y = { B: 0.25, F: 0.72 } // isometric view in the brochure exists for unit 2 and unit 6 layouts

// group of units on one plan image (no display name)
const wing = (id, rows) => ({
  id,
  units: rows.map(([no, area, facing, lay, x, y]) => {
    const two = TWO_BHK.includes(lay)
    return {
      no, wing: id, area, facing,
      type: two ? '2 BHK' : '3 BHK',
      beds: two ? 2 : 3,
      at: [x, y],
      rooms: LAYOUT[lay],
      iso: ISO_Y[lay],
    }
  }),
})

export const wings = [
  wing('wing-1', [
    [1, 1540, 'North', 'A', 0.12, 0.63],
    [2, 1205, 'West', 'B', 0.12, 0.36],
    [3, 1540, 'North', 'C', 0.12, 0.14],
    [4, 1530, 'East', 'D', 0.3, 0.14],
    [5, 1500, 'East', 'E', 0.49, 0.14],
    [6, 1655, 'East', 'F', 0.48, 0.39],
    [7, 1240, 'East', 'G', 0.48, 0.63],
    [8, 1515, 'East', 'H', 0.48, 0.84],
    [9, 1545, 'East', 'I', 0.31, 0.64],
  ]),
  wing('wing-2', [
    [10, 1545, 'North', 'A', 0.15, 0.75],
    [11, 1205, 'West', 'B', 0.15, 0.45],
    [12, 1530, 'North', 'C', 0.15, 0.14],
    [13, 1530, 'East', 'D', 0.3, 0.18],
    [14, 1500, 'East', 'E', 0.62, 0.16],
    [15, 1650, 'East', 'F', 0.62, 0.5],
    [16, 1505, 'East', 'H', 0.62, 0.81],
    [17, 1475, 'North', 'I', 0.35, 0.75],
  ]),
  wing('wing-3', [
    [18, 1545, 'North', 'A', 0.15, 0.77],
    [19, 1205, 'West', 'B', 0.15, 0.45],
    [20, 1540, 'North', 'C', 0.15, 0.14],
    [21, 1530, 'East', 'D', 0.36, 0.18],
    [22, 1500, 'East', 'E', 0.62, 0.16],
    [23, 1650, 'East', 'F', 0.62, 0.5],
    [24, 1505, 'East', 'H', 0.62, 0.81],
    [25, 1510, 'North', 'J', 0.34, 0.75],
  ]),
]

// views shown inside the plan dialog
export const planViews = (u) => {
  const v = [{ key: 'plan', label: 'Floor plan', src: `/images/plans/${u.wing}.webp`, ratio: PLAN_RATIO, at: u.at, zoom: 2.4 }]
  if (u.iso) v.push({ key: 'iso', label: '3D view', src: '/images/plans/isometric.webp', ratio: ISO_RATIO, at: [0.5, u.iso], zoom: 1.9 })
  return v
}

export const facts = [
  ['25', 'Homes'],
  ['1205–1655', 'Sq.ft'],
  ['100%', 'Vastu'],
  ['56%', 'Open space'],
  ['3', 'Lifts'],
]
export const badges = ['No common wall', 'E-Khatha flats', 'BMRDA approved', 'CC & OC project', 'RERA approved']
export const RERA = 'PRM/KA/RERA/1251/308/PR/301026/009059'
