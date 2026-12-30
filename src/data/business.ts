export const BUSINESS = {
  name: 'ASR Architects',
  fullTitle: 'ASR Architects & Designers',
  category: 'Architect in Chennai, Tamil Nadu',
  rating: '4.7',
  reviewCount: 32,
  reviewSource: 'Google reviews',
  secondaryRating: '4.6/5',
  secondarySource: 'Justdial',
  secondaryVotes: 33,
  address:
    'No.6, Perambur Red Hills High Rd, Ganesh Nagar, Parimalam Nagar, Vinayakapuram, Kolathur, Chennai, Tamil Nadu 600099',
  shortLocation: 'Kolathur, Chennai',
  phoneDisplay: '097910 25714',
  phoneTel: '+919791025714',
  whatsappNumber: '919791025714',
  email: 'asrarchitects22@gmail.com',
  hours: 'Open · Closes 9 PM',
  directionsUrl:
    'https://www.google.com/maps/search/?api=1&query=ASR+Architects+No.6+Perambur+Red+Hills+High+Rd+Kolathur+Chennai+Tamil+Nadu+600099',
} as const;

export type ServiceId =
  | 'residential'
  | 'commercial'
  | 'interiors'
  | 'planning'
  | 'elevation'
  | 'renovation';

export interface ArchitecturalService {
  id: ServiceId;
  index: string;
  title: string;
  shortLabel: string;
  description: string;
  deliverables: string;
  span: 'wide' | 'standard';
}

export const ARCHITECTURAL_SERVICES: ArchitecturalService[] = [
  {
    id: 'residential',
    index: '01',
    title: 'Residential Architecture',
    shortLabel: 'Residential Home Design',
    description:
      'Custom independent residences, duplexes, and multi-unit dwellings planned around natural daylight, cross-ventilation, and Chennai’s coastal climate.',
    deliverables: 'Site Analysis · Floor Plans · Structural Coordination',
    span: 'wide',
  },
  {
    id: 'commercial',
    index: '02',
    title: 'Commercial Spaces',
    shortLabel: 'Commercial Architecture',
    description:
      'Functional retail storefronts, office complexes, gated community arches, and mixed-use buildings engineered for efficient circulation and street presence.',
    deliverables: 'Space Programming · Facade Design · Working Drawings',
    span: 'standard',
  },
  {
    id: 'interiors',
    index: '03',
    title: 'Interior Architecture',
    shortLabel: 'Interior Design',
    description:
      'Cohesive interior volumes integrating feature staircases, custom millwork, lighting layouts, and natural stone surfaces with calm proportions.',
    deliverables: 'Material Palette · Joinery Details · Lighting Layout',
    span: 'standard',
  },
  {
    id: 'planning',
    index: '04',
    title: 'Floor Planning & Vastu Layouts',
    shortLabel: 'Floor Plan & Vastu',
    description:
      'Precision space planning that balances practical daily flow, plot setbacks, parking clearance, and traditional spatial orientation.',
    deliverables: '2D Layouts · Zoning Diagrams · Revision Walkthroughs',
    span: 'wide',
  },
  {
    id: 'elevation',
    index: '05',
    title: '3D Elevation & Visualization',
    shortLabel: '3D Elevation Design',
    description:
      'Detailed exterior massing and material studies allowing you to inspect proportions, balconies, and facade lighting before construction begins.',
    deliverables: 'Exterior Massing · Material Views · Daylight Study',
    span: 'standard',
  },
  {
    id: 'renovation',
    index: '06',
    title: 'Renovation & Remodeling',
    shortLabel: 'Renovation & Remodeling',
    description:
      'Thoughtful structural extensions, facade renewals, and interior reconfigurations that bring older properties into contemporary use.',
    deliverables: 'Condition Audit · Phased Plan · Reconfiguration',
    span: 'standard',
  },
];

export type WorkCategory = 'All' | 'Residential' | 'Commercial' | 'Interiors';

export interface ClientWork {
  id: string;
  index: string;
  title: string;
  category: Exclude<WorkCategory, 'All'>;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  aspect: 'wide' | 'standard';
}

export const CLIENT_WORKS: ClientWork[] = [
  {
    id: 'work-01',
    index: '01',
    title: 'Modern Brick & Pergola Residence',
    category: 'Residential',
    subtitle: '3D Exterior Elevation · Cladding, louvers & compound gate design',
    imageSrc: '/assets/aistudio/image_cf97ea51.png',
    imageAlt:
      'Modern residential exterior elevation by ASR Architects featuring brick cladding, pergola roof louvers, and warm lighting',
    aspect: 'wide',
  },
  {
    id: 'work-02',
    index: '02',
    title: 'Dusk Glass Pavilion Lounge',
    category: 'Residential',
    subtitle: 'Exterior & Landscape Lighting · Full-height glazing & stepped approach',
    imageSrc: '/assets/aistudio/image_7ce88f91.png',
    imageAlt:
      'Contemporary glass pavilion lounge exterior designed by ASR Architects with timber soffit and illuminated garden pathway',
    aspect: 'standard',
  },
  {
    id: 'work-03',
    index: '03',
    title: 'Curved Floating Timber Staircase',
    category: 'Interiors',
    subtitle: 'Interior Architecture · Sculpted open-riser stair & stainless balustrade',
    imageSrc: '/assets/aistudio/image_c4809ab4.png',
    imageAlt:
      'Interior view of a curved wooden floating staircase with brushed metal railing and living area by ASR Architects',
    aspect: 'standard',
  },
  {
    id: 'work-04',
    index: '04',
    title: 'Brindavanam — Ozone Farms Arch',
    category: 'Commercial',
    subtitle: 'Gated Layout Entrance · Curved canopy portal & signage wall',
    imageSrc: '/assets/aistudio/image_0dd76e95.png',
    imageAlt:
      'Brindavanam entrance arch for Ozone Farms designed by ASR Architects with curved cantilevered roof and architectural lighting',
    aspect: 'wide',
  },
];

export interface ClientReviewItem {
  id: string;
  index: string;
  author: string;
  meta: string;
  date: string;
  rating: number;
  screenshotSrc: string;
  screenshotAlt: string;
  /** CSS object-position / scale tuning to cleanly trim the bottom "Hover to react" bar */
  hasAttachment?: boolean;
  sourceLabel: string;
}

export const CLIENT_REVIEWS: ClientReviewItem[] = [
  {
    id: 'review-r1',
    index: '01',
    author: 'thiyagu rajan',
    meta: '1 review',
    date: '9 months ago',
    rating: 5,
    screenshotSrc: '/assets/aistudio/r1_b4b806a7.png',
    screenshotAlt:
      'Verified 5-star Google review from thiyagu rajan praising ASR Architects for their professional experience and modern elevation design within budget',
    sourceLabel: 'Google Review · R1',
  },
  {
    id: 'review-r2',
    index: '02',
    author: 'JAWA',
    meta: '5 reviews · 2 photos',
    date: 'a year ago',
    rating: 5,
    screenshotSrc: '/assets/aistudio/r2_6f37d507.png',
    screenshotAlt:
      'Verified 5-star Google review from JAWA appreciating Mr Robin for prompt plan design services, signed SUBRAMANYAM, with attached commercial building photo',
    hasAttachment: true,
    sourceLabel: 'Google Review · R2',
  },
];
