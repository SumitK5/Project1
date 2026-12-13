import { FLOOR_MAP } from './blueprints';
import { getFloorElevationAt } from './physics';
import { FloorId, TourDefinition, TourKeyframe } from './types';

export const TOURS: TourDefinition[] = [
  {
    id: 'tour-full-building',
    category: 'building',
    floor: 'all',
    title: 'Full Residence Vlog Tour',
    subtitle: 'Complete 4-floor vlogging POV walkthrough from Street & Parking to Open Terrace',
    durationSec: 52,
    keyframes: [
      {
        floor: 'ground',
        x: 22.8, z: 42.5, eyeOffsetFt: 5.5,
        lookX: 20.0, lookZ: 24.0, lookYOffsetFt: 9.0,
        roomName: 'East Facade & Arrival',
        caption: 'Welcome to Jivane Residence, Deoni — modern minimalist East-facing elevation.',
      },
      {
        floor: 'ground',
        x: 25.5, z: 34.0, eyeOffsetFt: 5.4,
        lookX: 22.5, lookZ: 18.0, lookYOffsetFt: 4.5,
        roomName: 'Stilt Parking',
        caption: 'Spacious 14\'9" × 17\'9" tiled parking portico with architectural soffit LEDs.',
      },
      {
        floor: 'ground',
        x: 21.0, z: 17.6, eyeOffsetFt: 5.4,
        lookX: 20.8, lookZ: 9.0, lookYOffsetFt: 5.2,
        roomName: 'Entrance Otta',
        caption: 'Ascending the traditional Otta to the carved main double entrance door.',
      },
      {
        floor: 'ground',
        x: 21.2, z: 11.8, eyeOffsetFt: 5.4,
        lookX: 23.0, lookZ: 4.0, lookYOffsetFt: 4.8,
        roomName: 'Ground Hall',
        caption: 'Ground Floor Hall (12\'6" × 14\'6") — neutral marble, warm teak, and recessed cove lighting.',
      },
      {
        floor: 'ground',
        x: 14.5, z: 12.6, eyeOffsetFt: 5.4,
        lookX: 8.5, lookZ: 6.5, lookYOffsetFt: 4.5,
        roomName: 'Ground Bedroom',
        caption: 'Glancing into the South-West Bedroom (13\'6" × 10\'0") with custom backlit headboard.',
      },
      {
        floor: 'ground',
        x: 13.6, z: 22.0, eyeOffsetFt: 5.4,
        lookX: 10.2, lookZ: 27.6, lookYOffsetFt: 4.5,
        roomName: 'Ground Kitchen & Pooja',
        caption: 'Vastu South-East modular kitchen with quartz counters and East-facing Pooja Mandir.',
      },
      // First Floor transition
      {
        floor: 'first',
        x: 22.5, z: 34.6, eyeOffsetFt: 5.4,
        lookX: 19.0, lookZ: 27.0, lookYOffsetFt: 5.2,
        roomName: 'First Floor Wide Gallery',
        caption: 'Stepping onto the First Floor Wide Gallery (13\'3" × 7\'9") with toughened glass railing.',
      },
      {
        floor: 'first',
        x: 19.6, z: 26.2, eyeOffsetFt: 5.4,
        lookX: 23.5, lookZ: 18.5, lookYOffsetFt: 4.8,
        roomName: 'First Floor Hall',
        caption: 'Open-plan First Floor Hall (12\'6" × 14\'9") featuring fluted wood TV console and LED ceiling tray.',
      },
      {
        floor: 'first',
        x: 13.5, z: 18.0, eyeOffsetFt: 5.4,
        lookX: 9.5, lookZ: 24.5, lookYOffsetFt: 4.5,
        roomName: 'Kitchen cum Dining',
        caption: 'Seamless 12\'0" × 17\'3" Kitchen cum Dining with 6-seater teak table and Pooja sanctuary.',
      },
      {
        floor: 'first',
        x: 13.6, z: 8.6, eyeOffsetFt: 5.4,
        lookX: 7.5, lookZ: 5.5, lookYOffsetFt: 4.5,
        roomName: 'First Floor Bedroom',
        caption: 'First Floor Bedroom (13\'6" × 11\'0") with direct private entry to Attached Bath (7\' × 5\').',
      },
      {
        floor: 'first',
        x: 18.2, z: 4.0, eyeOffsetFt: 5.3,
        lookX: 21.8, lookZ: 2.5, lookYOffsetFt: 4.4,
        roomName: 'Attached Bath (7×5)',
        caption: 'Blueprint-accurate ensuite A-Bath connected exclusively to the Bedroom, separate from C-Bath.',
      },
      // Second Floor transition
      {
        floor: 'second',
        x: 20.5, z: 18.6, eyeOffsetFt: 5.4,
        lookX: 25.0, lookZ: 18.6, lookYOffsetFt: 4.8,
        roomName: 'Second Floor Lobby',
        caption: 'Arriving at the Second Floor family Lobby (12\'6" × 8\'0") connecting both Master Suites.',
      },
      {
        floor: 'second',
        x: 13.0, z: 9.8, eyeOffsetFt: 5.4,
        lookX: 6.5, lookZ: 6.2, lookYOffsetFt: 4.5,
        roomName: 'Master Bedroom 1',
        caption: 'West Master Suite (13\'6" × 13\'0") with warm wood flooring and indirect cove illumination.',
      },
      {
        floor: 'second',
        x: 18.4, z: 3.8, eyeOffsetFt: 5.3,
        lookX: 25.0, lookZ: 2.8, lookYOffsetFt: 4.4,
        roomName: 'Dressing & Master Bath 1',
        caption: 'Walk-in Dressing vanity flowing straight into Master A-Bath (8\' × 5\') per blueprint.',
      },
      {
        floor: 'second',
        x: 13.2, z: 23.0, eyeOffsetFt: 5.4,
        lookX: 7.5, lookZ: 25.8, lookYOffsetFt: 4.5,
        roomName: 'Master Bedroom 2',
        caption: 'East Master Suite (13\'6" × 12\'9") with its private A-Bath (9\' × 5\') and balcony gallery.',
      },
      {
        floor: 'second',
        x: 22.5, z: 26.2, eyeOffsetFt: 5.3,
        lookX: 27.6, lookZ: 26.2, lookYOffsetFt: 4.6,
        roomName: 'Meditation Room',
        caption: 'Serene North-East Meditation Room (6\'6" × 8\'0") with backlit minimalist altar.',
      },
      {
        floor: 'second',
        x: 19.6, z: 34.4, eyeOffsetFt: 5.4,
        lookX: 25.5, lookZ: 34.0, lookYOffsetFt: 4.4,
        roomName: 'Wide Sit Out',
        caption: 'Elevated 13\'3" × 7\'9" Wide Sit Out lounge overlooking the East avenue.',
      },
      // Terrace Floor transition
      {
        floor: 'terrace',
        x: 18.0, z: 21.0, eyeOffsetFt: 5.5,
        lookX: 10.5, lookZ: 15.0, lookYOffsetFt: 5.2,
        roomName: 'Open Sky Terrace',
        caption: 'Stepping out onto the panoramic Open Terrace with warm timber pergola and architectural lighting.',
      },
      {
        floor: 'terrace',
        x: 10.5, z: 27.0, eyeOffsetFt: 5.5,
        lookX: 20.5, lookZ: 26.0, lookYOffsetFt: 5.0,
        roomName: 'Terrace Lounge Deck',
        caption: 'Complete Maharashtra luxury residence — modern minimalist living across all four levels.',
      },
    ],
  },
  {
    id: 'tour-floor-ground',
    category: 'floor',
    floor: 'ground',
    title: 'Ground Floor Walkthrough',
    subtitle: 'Parking · Otta · Hall · Ground Bedroom · Bath/WC · Kitchen & Pooja',
    durationSec: 24,
    keyframes: [
      { floor: 'ground', x: 25.0, z: 35.0, lookX: 21.5, lookZ: 18.0, roomName: 'Stilt Parking', caption: 'Entering through the tiled stilt parking portico.' },
      { floor: 'ground', x: 21.0, z: 17.8, lookX: 20.8, lookZ: 11.0, roomName: 'Entrance Otta', caption: 'Stepping onto the elevated Otta towards the main double door.' },
      { floor: 'ground', x: 20.8, z: 12.6, lookX: 23.0, lookZ: 4.5, roomName: 'Ground Hall', caption: 'Inside the Ground Floor Hall (12\'6" × 14\'6").' },
      { floor: 'ground', x: 18.5, z: 12.2, lookX: 13.8, lookZ: 12.0, roomName: 'Hall Archway', caption: 'Moving through the central corridor linking Bedroom, Bath, and Kitchen.' },
      { floor: 'ground', x: 14.0, z: 8.6, lookX: 6.5, lookZ: 5.0, roomName: 'Ground Bedroom', caption: 'South-West Ground Bedroom (13\'6" × 10\'0") with warm wood palette.' },
      { floor: 'ground', x: 14.2, z: 15.8, lookX: 9.0, lookZ: 13.2, roomName: 'Bath & WC Foyer', caption: 'Dedicated Bath (8\' × 4\'), WC (5\' × 4\'), and external floating wash basin.' },
      { floor: 'ground', x: 13.6, z: 22.8, lookX: 9.2, lookZ: 27.6, roomName: 'Kitchen & Pooja', caption: 'Vastu South-East modular Kitchen with East-facing Pooja Mandir.' },
    ],
  },
  {
    id: 'tour-floor-first',
    category: 'floor',
    floor: 'first',
    title: 'First Floor Walkthrough',
    subtitle: 'Wide Gallery · Living Hall · Kitchen-Dining · Bedroom · A-Bath & C-Bath',
    durationSec: 26,
    keyframes: [
      { floor: 'first', x: 22.5, z: 34.4, lookX: 18.6, lookZ: 29.0, roomName: 'Wide Gallery', caption: 'Wide Gallery (13\'3" × 7\'9") with glass parapet and timber LED soffit.' },
      { floor: 'first', x: 18.6, z: 27.0, lookX: 24.0, lookZ: 19.5, roomName: 'First Floor Hall', caption: 'Bright living Hall (12\'6" × 14\'9") with U-shaped minimalist sofas.' },
      { floor: 'first', x: 20.2, z: 18.6, lookX: 11.0, lookZ: 17.5, roomName: 'Living to Dining', caption: 'Open-plan archway flowing directly into Kitchen cum Dining.' },
      { floor: 'first', x: 13.2, z: 18.5, lookX: 9.5, lookZ: 25.8, roomName: 'Kitchen cum Dining', caption: '6-seater dining, L-shaped modular kitchen, and Vastu Pooja niche.' },
      { floor: 'first', x: 14.2, z: 12.6, lookX: 12.0, lookZ: 7.0, roomName: 'Bedroom Entry', caption: 'Entering the First Floor Bedroom (13\'6" × 11\'0").' },
      { floor: 'first', x: 12.6, z: 7.4, lookX: 6.2, lookZ: 5.5, roomName: 'First Floor Bedroom', caption: 'Minimalist teak headboard with soft cove light and wardrobe wall.' },
      { floor: 'first', x: 17.6, z: 4.2, lookX: 21.8, lookZ: 2.5, roomName: 'Attached Bath (7×5)', caption: 'Direct private entry into A-Bath (7\' × 5\') — accurately separated from C-Bath.' },
    ],
  },
  {
    id: 'tour-floor-second',
    category: 'floor',
    floor: 'second',
    title: 'Second Floor Walkthrough',
    subtitle: 'Lobby · M-Bed 1 + Dressing + A-Bath · M-Bed 2 + A-Bath · Meditation · Sit Out',
    durationSec: 28,
    keyframes: [
      { floor: 'second', x: 20.5, z: 18.4, lookX: 25.5, lookZ: 18.4, roomName: 'Second Floor Lobby', caption: 'Upstairs Family Lobby (12\'6" × 8\'0") beside the duplex staircase.' },
      { floor: 'second', x: 13.8, z: 11.4, lookX: 6.5, lookZ: 6.5, roomName: 'Master Bedroom 1', caption: 'Master Bedroom 1 (13\'6" × 13\'0") with king suite and backlit accent wall.' },
      { floor: 'second', x: 18.2, z: 3.8, lookX: 25.0, lookZ: 2.8, roomName: 'Dressing & A-Bath (8×5)', caption: 'Master Dressing vanity flowing directly into A-Bath (8\' × 5\').' },
      { floor: 'second', x: 17.8, z: 19.6, lookX: 12.0, lookZ: 22.0, roomName: 'Master Suite 2 Entry', caption: 'Crossing the lobby corridor into Master Bedroom 2.' },
      { floor: 'second', x: 12.8, z: 23.0, lookX: 6.5, lookZ: 26.5, roomName: 'Master Bedroom 2', caption: 'East Master Suite (13\'6" × 12\'9") with private A-Bath (9\' × 5\') and balcony.' },
      { floor: 'second', x: 10.4, z: 17.6, lookX: 5.5, lookZ: 16.0, roomName: 'Master Bath 2 (9×5)', caption: 'Dedicated A-Bath (9\' × 5\') opening exclusively from Master Bedroom 2.' },
      { floor: 'second', x: 22.2, z: 26.2, lookX: 27.6, lookZ: 26.2, roomName: 'Meditation Room', caption: 'Quiet North-East Meditation Room (6\'6" × 8\'0") in warm teak.' },
      { floor: 'second', x: 19.2, z: 34.0, lookX: 25.8, lookZ: 34.0, roomName: 'Wide Sit Out', caption: 'Finishing on the 13\'3" × 7\'9" Wide Sit Out balcony.' },
    ],
  },
  {
    id: 'tour-floor-terrace',
    category: 'floor',
    floor: 'terrace',
    title: 'Terrace Floor Walkthrough',
    subtitle: 'Staircase Tower · Open Terrace Deck · Timber Pergola Lounge · Store',
    durationSec: 16,
    keyframes: [
      { floor: 'terrace', x: 18.2, z: 19.2, lookX: 12.0, lookZ: 24.0, roomName: 'Terrace Entry', caption: 'Emerging from the staircase headroom onto the Open Terrace.' },
      { floor: 'terrace', x: 11.4, z: 25.0, lookX: 8.0, lookZ: 12.0, roomName: 'West Terrace Deck', caption: 'Full-length anti-skid travertine terrace with lush tropical planters.' },
      { floor: 'terrace', x: 10.2, z: 11.0, lookX: 17.5, lookZ: 4.0, roomName: 'Pergola & Store', caption: 'Timber-slat architectural pergola with integrated LED rails beside the Store.' },
      { floor: 'terrace', x: 21.8, z: 29.0, lookX: 16.0, lookZ: 36.5, roomName: 'East Terrace View', caption: 'Unobstructed East sunrise views across Nilanga Road, Deoni.' },
    ],
  },
  // Specific Room Playable Video Tours
  {
    id: 'tour-room-gf-hall',
    category: 'room',
    floor: 'ground',
    title: 'Ground Hall (12\'6" × 14\'6")',
    subtitle: 'Living room seating, fluted TV unit & warm LED cove',
    durationSec: 11,
    keyframes: [
      { floor: 'ground', x: 20.6, z: 13.2, lookX: 23.0, lookZ: 4.5, roomName: 'Ground Hall', caption: 'Arrival view from the main double door into Ground Hall.' },
      { floor: 'ground', x: 24.2, z: 10.5, lookX: 21.0, lookZ: 3.5, roomName: 'Ground Hall', caption: 'U-shaped plush neutral seating centered on a honed marble table.' },
      { floor: 'ground', x: 20.5, z: 6.5, lookX: 26.2, lookZ: 13.8, roomName: 'Ground Hall', caption: 'Clean sightline back toward the floating TV wall and entrance.' },
    ],
  },
  {
    id: 'tour-room-gf-kitchen',
    category: 'room',
    floor: 'ground',
    title: 'Ground Kitchen & Pooja',
    subtitle: 'Modular L-kitchen, quartz counters & Vastu Mandir',
    durationSec: 11,
    keyframes: [
      { floor: 'ground', x: 14.0, z: 21.2, lookX: 9.0, lookZ: 27.2, roomName: 'Ground Kitchen', caption: 'Entering the South-East modular kitchen.' },
      { floor: 'ground', x: 10.6, z: 23.8, lookX: 7.0, lookZ: 27.6, roomName: 'Ground Kitchen', caption: 'Under-cabinet warm LED strip illuminating the quartz prep counter.' },
      { floor: 'ground', x: 11.4, z: 25.0, lookX: 14.8, lookZ: 28.4, roomName: 'Pooja Mandir', caption: 'Dedicated North-East Pooja Mandir niche with warm backlit jaali.' },
    ],
  },
  {
    id: 'tour-room-ff-hall',
    category: 'room',
    floor: 'first',
    title: 'First Hall & Wide Gallery',
    subtitle: 'Primary family living room & East glass balcony',
    durationSec: 12,
    keyframes: [
      { floor: 'first', x: 22.8, z: 34.8, lookX: 18.8, lookZ: 28.0, roomName: 'Wide Gallery', caption: 'Wide Gallery balcony overlooking the East road.' },
      { floor: 'first', x: 19.2, z: 26.6, lookX: 24.5, lookZ: 19.0, roomName: 'First Floor Hall', caption: 'Expansive 12\'6" × 14\'9" living hall with warm recessed LED ceiling.' },
      { floor: 'first', x: 24.5, z: 20.4, lookX: 17.0, lookZ: 23.0, roomName: 'First Floor Hall', caption: 'Fluted teak TV media console on the central spine wall.' },
    ],
  },
  {
    id: 'tour-room-ff-kitdin',
    category: 'room',
    floor: 'first',
    title: 'First Kitchen cum Dining',
    subtitle: '6-seater teak dining, modular kitchen & Pooja niche',
    durationSec: 12,
    keyframes: [
      { floor: 'first', x: 14.2, z: 16.5, lookX: 9.8, lookZ: 15.8, roomName: 'Dining Zone', caption: '6-seater minimalist dining area with linear brass pendant lighting.' },
      { floor: 'first', x: 12.6, z: 21.5, lookX: 8.5, lookZ: 27.8, roomName: 'Modular Kitchen', caption: 'L-shaped handleless matte cabinets with quartz counters and hob.' },
      { floor: 'first', x: 11.2, z: 24.4, lookX: 14.6, lookZ: 28.2, roomName: 'Pooja Mandir', caption: 'East-facing Vastu Pooja Mandir integrated cleanly in the corner.' },
    ],
  },
  {
    id: 'tour-room-ff-bed',
    category: 'room',
    floor: 'first',
    title: 'First Bed & Attached Bath',
    subtitle: 'Bedroom (13\'6" × 11\') with private A-Bath (7\' × 5\')',
    durationSec: 12,
    keyframes: [
      { floor: 'first', x: 13.8, z: 9.4, lookX: 6.5, lookZ: 5.5, roomName: 'First Bedroom', caption: 'Warm oak flooring, backlit headboard, and clean wardrobe elevation.' },
      { floor: 'first', x: 12.4, z: 5.4, lookX: 18.5, lookZ: 3.8, roomName: 'Bedroom to A-Bath', caption: 'Stepping directly from Bedroom into its attached A-Bath (7\' × 5\').' },
      { floor: 'first', x: 18.2, z: 3.6, lookX: 22.0, lookZ: 2.5, roomName: 'Attached Bath (7×5)', caption: 'Honed stone tiling, backlit round mirror, and glass shower enclosure.' },
    ],
  },
  {
    id: 'tour-room-sf-mbed1',
    category: 'room',
    floor: 'second',
    title: 'Master Suite 1 + Dressing + Bath',
    subtitle: 'M-Bed 1 (13\'6" × 13\') flowing into Dressing & A-Bath (8\' × 5\')',
    durationSec: 14,
    keyframes: [
      { floor: 'second', x: 13.6, z: 10.8, lookX: 6.2, lookZ: 6.5, roomName: 'Master Bedroom 1', caption: 'Primary South-West Master Suite with luxury neutral linen and warm wood.' },
      { floor: 'second', x: 13.4, z: 4.8, lookX: 18.6, lookZ: 2.5, roomName: 'Master Dressing', caption: 'Open threshold into the bespoke Dressing room & vanity basin.' },
      { floor: 'second', x: 18.6, z: 3.8, lookX: 25.5, lookZ: 2.8, roomName: 'Master Bath 1 (8×5)', caption: 'Direct blueprint transition from Dressing into A-Bath (8\' × 5\').' },
      { floor: 'second', x: 23.0, z: 3.4, lookX: 28.0, lookZ: 2.6, roomName: 'Master Bath 1 (8×5)', caption: 'Spa-grade minimalist fixtures with recessed LED wall wash.' },
    ],
  },
  {
    id: 'tour-room-sf-mbed2',
    category: 'room',
    floor: 'second',
    title: 'Master Suite 2 + A-Bath + Gallery',
    subtitle: 'M-Bed 2 (13\'6" × 12\'9"), private A-Bath (9\' × 5\') & East Gallery',
    durationSec: 14,
    keyframes: [
      { floor: 'second', x: 13.6, z: 22.0, lookX: 6.5, lookZ: 26.2, roomName: 'Master Bedroom 2', caption: 'Front Master Bedroom with upholstered king bed and warm cove tray.' },
      { floor: 'second', x: 10.6, z: 20.6, lookX: 7.5, lookZ: 16.0, roomName: 'Master Bath 2 (9×5)', caption: 'Stepping north into its dedicated A-Bath (9\' × 5\') per architectural plan.' },
      { floor: 'second', x: 9.8, z: 16.6, lookX: 4.5, lookZ: 16.2, roomName: 'Master Bath 2 (9×5)', caption: 'Full vanity counter, wall-hung WC, and frameless walk-in shower.' },
      { floor: 'second', x: 13.2, z: 34.8, lookX: 6.5, lookZ: 35.0, roomName: 'Wide Gallery (14\'3" × 5\')', caption: 'Opening out onto the private East Wide Gallery.' },
    ],
  },
  {
    id: 'tour-room-sf-meditation',
    category: 'room',
    floor: 'second',
    title: 'Lobby, Meditation & Wide Sit Out',
    subtitle: 'Upstairs lounge, North-East sanctuary & outdoor sit-out',
    durationSec: 13,
    keyframes: [
      { floor: 'second', x: 20.0, z: 18.4, lookX: 26.0, lookZ: 18.8, roomName: 'Second Floor Lobby', caption: 'Intimate family lounge with five sculptural accent armchairs.' },
      { floor: 'second', x: 22.2, z: 26.0, lookX: 27.6, lookZ: 26.2, roomName: 'Meditation Room', caption: 'Peaceful Meditation Room (6\'6" × 8\'0") with warm backlit arch.' },
      { floor: 'second', x: 18.6, z: 33.8, lookX: 25.5, lookZ: 34.0, roomName: 'Wide Sit Out', caption: 'Breezy 13\'3" × 7\'9" Wide Sit Out with teak lounge chairs.' },
    ],
  },
];

export interface EvaluatedTourPose {
  floor: FloorId;
  x: number;
  z: number;
  eyeYFt: number;
  lookX: number;
  lookZ: number;
  lookYFt: number;
  caption: string;
  roomName: string;
  keyframeIndex: number;
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

/**
 * Evaluates a Vlogging POV tour at normalized progress [0, 1].
 * Automatically splits spline continuity cleanly across floor transitions so the
 * camera never shoots through concrete floor slabs, and adds subtle handheld vlog bob.
 */
export function evaluateTourAt(tour: TourDefinition, progress01: number): EvaluatedTourPose {
  const kfs = tour.keyframes;
  const clamped = Math.max(0, Math.min(1, progress01));
  if (kfs.length === 1) {
    const k = kfs[0];
    const base = getFloorElevationAt(k.floor, k.x, k.z);
    const eyeOff = k.eyeOffsetFt ?? 5.4;
    return {
      floor: k.floor,
      x: k.x,
      z: k.z,
      eyeYFt: base + eyeOff,
      lookX: k.lookX,
      lookZ: k.lookZ,
      lookYFt: base + (k.lookYOffsetFt ?? 4.7),
      caption: k.caption,
      roomName: k.roomName,
      keyframeIndex: 0,
    };
  }

  const totalSegs = kfs.length - 1;
  const scaled = clamped * totalSegs;
  const segIdx = Math.min(totalSegs - 1, Math.floor(scaled));
  const localT = scaled - segIdx;

  const k1: TourKeyframe = kfs[segIdx];
  const k2: TourKeyframe = kfs[segIdx + 1];

  // If moving between different floors, cut cleanly at midpoint to the new floor
  if (k1.floor !== k2.floor) {
    const active = localT < 0.5 ? k1 : k2;
    const base = getFloorElevationAt(active.floor, active.x, active.z);
    const eyeOff = active.eyeOffsetFt ?? 5.4;
    return {
      floor: active.floor,
      x: active.x,
      z: active.z,
      eyeYFt: base + eyeOff,
      lookX: active.lookX,
      lookZ: active.lookZ,
      lookYFt: base + (active.lookYOffsetFt ?? 4.7),
      caption: active.caption,
      roomName: active.roomName,
      keyframeIndex: localT < 0.5 ? segIdx : segIdx + 1,
    };
  }

  // Same-floor smooth Catmull-Rom interpolation (clamp neighbors to same floor)
  const k0 = segIdx > 0 && kfs[segIdx - 1].floor === k1.floor ? kfs[segIdx - 1] : k1;
  const k3 = segIdx + 2 < kfs.length && kfs[segIdx + 2].floor === k2.floor ? kfs[segIdx + 2] : k2;

  const smoothT = localT * localT * (3 - 2 * localT); // Gentle ease in/out per segment
  const x = catmullRom(k0.x, k1.x, k2.x, k3.x, smoothT);
  const z = catmullRom(k0.z, k1.z, k2.z, k3.z, smoothT);
  const lookX = catmullRom(k0.lookX, k1.lookX, k2.lookX, k3.lookX, smoothT);
  const lookZ = catmullRom(k0.lookZ, k1.lookZ, k2.lookZ, k3.lookZ, smoothT);

  const eyeOff = (k1.eyeOffsetFt ?? 5.4) * (1 - smoothT) + (k2.eyeOffsetFt ?? 5.4) * smoothT;
  const lookOff =
    (k1.lookYOffsetFt ?? 4.7) * (1 - smoothT) + (k2.lookYOffsetFt ?? 4.7) * smoothT;

  const base = getFloorElevationAt(k1.floor, x, z);
  // Subtle natural handheld gimbal walking bob (~0.09 ft amplitude at human cadence)
  const stepsPhase = clamped * tour.durationSec * 1.75 * Math.PI * 2;
  const vlogBobFt = Math.sin(stepsPhase) * 0.085;

  const captionKf = localT < 0.65 ? k1 : k2;
  return {
    floor: k1.floor,
    x,
    z,
    eyeYFt: base + eyeOff + vlogBobFt,
    lookX,
    lookZ,
    lookYFt: base + lookOff + vlogBobFt * 0.35,
    caption: captionKf.caption,
    roomName: captionKf.roomName,
    keyframeIndex: localT < 0.65 ? segIdx : segIdx + 1,
  };
}

export function getTourById(id: string): TourDefinition {
  return TOURS.find((t) => t.id === id) ?? TOURS[0];
}

export function getFloorElevationDatum(floorId: FloorId): number {
  return FLOOR_MAP[floorId].elevationFt;
}
