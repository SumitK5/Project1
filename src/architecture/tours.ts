import { FLOOR_MAP } from './blueprints';
import { getFloorElevationAt } from './physics';
import { FloorId, TourDefinition, TourKeyframe } from './types';

/**
 * Curated Homeowner First-Person Walkthrough Tours.
 * Every single same-floor segment is routed strictly through actual blueprint
 * doorways, arches, and clear corridors so the viewer naturally walks through
 * their own home without ever clipping a wall, closed door, or piece of furniture.
 */
export const TOURS: TourDefinition[] = [
  {
    id: 'tour-full-building',
    category: 'building',
    floor: 'all',
    title: 'Complete Home Walkthrough',
    subtitle: 'Continuous stair-climbing walk from East Road & Parking through all 4 floors to Open Sky Terrace',
    durationSec: 105,
    keyframes: [
      // --- GROUND FLOOR ---
      {
        floor: 'ground',
        x: 23.0, z: 50.5, eyeOffsetFt: 6.2,
        lookX: 16.0, lookZ: 22.0, lookYOffsetFt: 14.5,
        roomName: 'East Facade & Arrival',
        caption: 'Arriving home along Nilanga Road — modern East-facing elevation with warm teak fins and architectural lighting.',
      },
      {
        floor: 'ground',
        x: 26.5, z: 40.5, eyeOffsetFt: 5.5,
        lookX: 23.0, lookZ: 24.0, lookYOffsetFt: 6.5,
        roomName: 'Front Gate Entry',
        caption: 'Stepping past the illuminated compound gate pillars toward the stilt parking portico.',
      },
      {
        floor: 'ground',
        x: 28.6, z: 35.5, eyeOffsetFt: 5.4,
        lookX: 23.0, lookZ: 22.0, lookYOffsetFt: 5.0,
        roomName: 'Stilt Parking',
        caption: 'Walking into the tiled 14\'9" × 17\'9" stilt parking portico beside the family SUV and scooters.',
      },
      {
        floor: 'ground',
        x: 28.6, z: 21.8, eyeOffsetFt: 5.4,
        lookX: 22.0, lookZ: 17.5, lookYOffsetFt: 5.0,
        roomName: 'Otta Steps',
        caption: 'Approaching the broad stone steps leading up to the elevated Maharashtrian Entrance Otta.',
      },
      {
        floor: 'ground',
        x: 27.6, z: 17.6, eyeOffsetFt: 5.4,
        lookX: 20.6, lookZ: 15.2, lookYOffsetFt: 5.2,
        roomName: 'Entrance Otta',
        caption: 'Ascending the Otta steps toward the carved teak main double entrance door.',
      },
      {
        floor: 'ground',
        x: 20.6, z: 17.4, eyeOffsetFt: 5.4,
        lookX: 21.5, lookZ: 9.0, lookYOffsetFt: 5.0,
        roomName: 'Main Entrance',
        caption: 'The double entrance doors swing open smoothly into the Ground Floor Hall.',
      },
      {
        floor: 'ground',
        x: 20.6, z: 12.2, eyeOffsetFt: 5.4,
        lookX: 23.2, lookZ: 4.5, lookYOffsetFt: 4.6,
        roomName: 'Ground Hall',
        caption: 'Ground Floor Hall (12\'6" × 14\'6") — honed marble flooring, U-shaped seating, and warm recessed cove lighting.',
      },
      {
        floor: 'ground',
        x: 18.8, z: 12.6, eyeOffsetFt: 5.4,
        lookX: 13.8, lookZ: 12.6, lookYOffsetFt: 4.8,
        roomName: 'Hall Archway',
        caption: 'Stepping through the central teak archway toward the Ground Bedroom and Kitchen wing.',
      },
      {
        floor: 'ground',
        x: 14.3, z: 12.6, eyeOffsetFt: 5.4,
        lookX: 14.0, lookZ: 8.0, lookYOffsetFt: 4.8,
        roomName: 'Inner Corridor',
        caption: 'Entering the private Ground Bedroom suite on the South-West corner.',
      },
      {
        floor: 'ground',
        x: 14.2, z: 9.4, eyeOffsetFt: 5.4,
        lookX: 6.5, lookZ: 5.4, lookYOffsetFt: 4.4,
        roomName: 'Ground Bedroom',
        caption: 'Ground Bedroom (13\'6" × 10\'0") with warm wood planks, backlit fluted headboard, and custom wardrobe.',
      },
      {
        floor: 'ground',
        x: 14.3, z: 12.6, eyeOffsetFt: 5.4,
        lookX: 14.5, lookZ: 21.0, lookYOffsetFt: 4.8,
        roomName: 'Bath & WC Foyer',
        caption: 'Walking down the inner passage past the dedicated Bath, WC, and floating stone vanity.',
      },
      {
        floor: 'ground',
        x: 14.6, z: 19.8, eyeOffsetFt: 5.4,
        lookX: 10.5, lookZ: 26.5, lookYOffsetFt: 4.5,
        roomName: 'Ground Kitchen',
        caption: 'Stepping into the Vastu South-East modular Kitchen with quartz countertops and under-cabinet LEDs.',
      },
      {
        floor: 'ground',
        x: 11.8, z: 23.6, eyeOffsetFt: 5.4,
        lookX: 14.4, lookZ: 28.0, lookYOffsetFt: 4.6,
        roomName: 'Pooja Mandir',
        caption: 'Dedicated East-facing Pooja Mandir sanctuary softly illuminated in warm golden light.',
      },
      // --- WALK BACK OUT TO EXTERIOR STAIRCASE & CLIMB CONTINUOUSLY TO FIRST FLOOR ---
      {
        floor: 'ground',
        x: 14.6, z: 19.8, eyeOffsetFt: 5.4,
        lookX: 14.6, lookZ: 12.6, lookYOffsetFt: 4.8,
        roomName: 'Kitchen Corridor',
        caption: 'Heading back through the Ground Hall toward the exterior architectural staircase.',
      },
      {
        floor: 'ground',
        x: 14.4, z: 12.6, eyeOffsetFt: 5.4,
        lookX: 20.6, lookZ: 12.6, lookYOffsetFt: 4.8,
        roomName: 'Hall Archway',
        caption: 'Crossing back into the Ground Hall.',
      },
      {
        floor: 'ground',
        x: 20.6, z: 12.6, eyeOffsetFt: 5.4,
        lookX: 20.6, lookZ: 18.0, lookYOffsetFt: 4.8,
        roomName: 'Main Entrance',
        caption: 'Stepping back onto the Entrance Otta.',
      },
      {
        floor: 'ground',
        x: 20.6, z: 17.6, eyeOffsetFt: 5.4,
        lookX: 28.5, lookZ: 17.6, lookYOffsetFt: 4.6,
        roomName: 'Entrance Otta',
        caption: 'Descending the broad Otta stone steps back toward the exterior staircase.',
      },
      {
        floor: 'ground',
        x: 28.6, z: 17.6, eyeOffsetFt: 5.4,
        lookX: 28.6, lookZ: 35.6, lookYOffsetFt: 4.8,
        roomName: 'Otta Steps',
        caption: 'Strolling along the Stilt Parking bay toward the First Floor staircase.',
      },
      {
        floor: 'ground',
        x: 28.6, z: 36.2, eyeOffsetFt: 5.4,
        lookX: 14.0, lookZ: 35.6, lookYOffsetFt: 5.2,
        roomName: 'Parking Passage',
        caption: 'Approaching the front dog-leg staircase rising to First Floor.',
      },
      {
        floor: 'ground',
        x: 15.6, z: 35.6, footYFt: 0.2, isStairClimb: true, eyeOffsetFt: 5.4,
        lookX: 4.5, lookZ: 35.6, lookYOffsetFt: 6.2,
        roomName: 'Stairs to First Floor',
        caption: 'Ascending the lower teak-tread flight toward the West mid-landing.',
      },
      {
        floor: 'ground',
        x: 4.2, z: 35.6, footYFt: 6.1, isStairClimb: true, eyeOffsetFt: 5.4,
        lookX: 4.2, lookZ: 31.8, lookYOffsetFt: 5.2,
        roomName: 'Stair Mid-Landing',
        caption: 'Turning smoothly on the sunlit West mid-landing halfway up to First Floor.',
      },
      {
        floor: 'ground',
        x: 4.2, z: 31.9, footYFt: 6.1, isStairClimb: true, eyeOffsetFt: 5.4,
        lookX: 16.5, lookZ: 31.9, lookYOffsetFt: 6.4,
        roomName: 'Upper Stair Flight',
        caption: 'Climbing the upper flight straight onto the First Floor Wide Gallery.',
      },
      {
        floor: 'first',
        x: 15.8, z: 31.9, footYFt: 12.0, isStairClimb: true, eyeOffsetFt: 5.4,
        lookX: 22.5, lookZ: 32.8, lookYOffsetFt: 5.0,
        roomName: 'First Wide Gallery',
        caption: 'Stepping directly off the top stair onto the First Floor Wide Gallery (13\'3" × 7\'9").',
      },

      // --- FIRST FLOOR ---
      {
        floor: 'first',
        x: 21.8, z: 33.4, eyeOffsetFt: 5.4,
        lookX: 18.4, lookZ: 29.8, lookYOffsetFt: 5.0,
        roomName: 'First Wide Gallery',
        caption: 'Frameless toughened glass railings and warm timber soffit welcoming you upstairs.',
      },
      {
        floor: 'first',
        x: 18.3, z: 32.0, eyeOffsetFt: 5.4,
        lookX: 19.6, lookZ: 24.0, lookYOffsetFt: 4.9,
        roomName: 'First Floor Entry',
        caption: 'Entering through the First Floor main teak doorway into the primary family living space.',
      },
      {
        floor: 'first',
        x: 18.6, z: 25.6, eyeOffsetFt: 5.4,
        lookX: 24.5, lookZ: 21.0, lookYOffsetFt: 4.7,
        roomName: 'First Floor Hall',
        caption: 'Expansive First Floor Hall (12\'6" × 14\'9") with designer sofas, 4K OLED media wall, and layered lighting.',
      },
      {
        floor: 'first',
        x: 19.4, z: 18.2, eyeOffsetFt: 5.4,
        lookX: 11.0, lookZ: 18.0, lookYOffsetFt: 4.6,
        roomName: 'Living to Dining Arch',
        caption: 'Passing smoothly through the wide open archway connecting Living Hall and Kitchen cum Dining.',
      },
      {
        floor: 'first',
        x: 14.2, z: 18.2, eyeOffsetFt: 5.4,
        lookX: 10.2, lookZ: 24.8, lookYOffsetFt: 4.6,
        roomName: 'Kitchen cum Dining',
        caption: '12\'0" × 17\'3" Kitchen cum Dining featuring a 6-seater teak table, modular L-kitchen, and Vastu Pooja niche.',
      },
      {
        floor: 'first',
        x: 14.2, z: 13.4, eyeOffsetFt: 5.4,
        lookX: 13.8, lookZ: 8.2, lookYOffsetFt: 4.7,
        roomName: 'First Bedroom Entry',
        caption: 'Heading through the bedroom doorway into the serene First Floor Bedroom.',
      },
      {
        floor: 'first',
        x: 13.6, z: 8.4, eyeOffsetFt: 5.4,
        lookX: 6.2, lookZ: 5.4, lookYOffsetFt: 4.4,
        roomName: 'First Floor Bedroom',
        caption: 'First Floor Bedroom (13\'6" × 11\'0") with custom wood paneling and direct private bath entry.',
      },
      {
        floor: 'first',
        x: 14.0, z: 4.2, eyeOffsetFt: 5.3,
        lookX: 20.5, lookZ: 3.4, lookYOffsetFt: 4.5,
        roomName: 'Attached Bath Entry',
        caption: 'Walking straight from Bedroom into its private Attached Bath (7\' × 5\'), completely separate from C-Bath.',
      },
      {
        floor: 'first',
        x: 18.4, z: 3.8, eyeOffsetFt: 5.3,
        lookX: 22.0, lookZ: 2.5, lookYOffsetFt: 4.4,
        roomName: 'Attached Bath (7×5)',
        caption: 'Honed stone tiling, backlit mirror vanity, and frameless walk-in rain shower.',
      },
      // --- WALK BACK TO INTERNAL DUPLEX U-STAIRCASE & CLIMB CONTINUOUSLY TO SECOND FLOOR ---
      {
        floor: 'first',
        x: 14.0, z: 4.2, eyeOffsetFt: 5.4,
        lookX: 14.0, lookZ: 12.6, lookYOffsetFt: 4.8,
        roomName: 'First Bedroom Return',
        caption: 'Returning through the bedroom toward the internal duplex U-staircase.',
      },
      {
        floor: 'first',
        x: 14.2, z: 13.4, eyeOffsetFt: 5.4,
        lookX: 14.2, lookZ: 18.0, lookYOffsetFt: 4.8,
        roomName: 'Dining Passage',
        caption: 'Walking out toward the open living archway.',
      },
      {
        floor: 'first',
        x: 14.4, z: 16.4, eyeOffsetFt: 5.4,
        lookX: 18.2, lookZ: 16.0, lookYOffsetFt: 4.8,
        roomName: 'Living to Stair Arch',
        caption: 'Turning toward the sculptural teak-and-glass duplex staircase.',
      },
      {
        floor: 'first',
        x: 18.1, z: 15.8, footYFt: 12.0, isStairClimb: true, eyeOffsetFt: 5.4,
        lookX: 18.1, lookZ: 8.0, lookYOffsetFt: 6.2,
        roomName: 'Duplex Stairs to Second',
        caption: 'Stepping onto the illuminated internal U-staircase climbing to Second Floor.',
      },
      {
        floor: 'first',
        x: 18.1, z: 7.6, footYFt: 15.5, isStairClimb: true, eyeOffsetFt: 5.4,
        lookX: 27.2, lookZ: 7.6, lookYOffsetFt: 6.2,
        roomName: 'Stair Landing 1',
        caption: 'Turning right on the first corner landing along the illuminated oak treads.',
      },
      {
        floor: 'first',
        x: 27.5, z: 7.6, footYFt: 19.0, isStairClimb: true, eyeOffsetFt: 5.4,
        lookX: 27.5, lookZ: 15.6, lookYOffsetFt: 6.2,
        roomName: 'Stair Landing 2',
        caption: 'Ascending the final flight straight into the Second Floor Family Lobby.',
      },
      {
        floor: 'second',
        x: 27.5, z: 15.0, footYFt: 22.5, isStairClimb: true, eyeOffsetFt: 5.4,
        lookX: 21.5, lookZ: 18.2, lookYOffsetFt: 4.8,
        roomName: 'Second Floor Lobby',
        caption: 'Arriving seamlessly into the Second Floor Lobby (12\'6" × 8\'0") connecting both Master Suites.',
      },

      // --- SECOND FLOOR (EXACT CAD RECESSED MASTER FOYER) ---
      {
        floor: 'second',
        x: 19.6, z: 16.8, eyeOffsetFt: 5.4,
        lookX: 14.0, lookZ: 16.2, lookYOffsetFt: 4.8,
        roomName: 'Master Suite Foyer',
        caption: 'Walking into the private recessed foyer serving Master Bedroom 1 and Master Bedroom 2.',
      },
      {
        floor: 'second',
        x: 14.1, z: 16.2, eyeOffsetFt: 5.4,
        lookX: 14.1, lookZ: 10.5, lookYOffsetFt: 4.7,
        roomName: 'Master Suite 1 Entry',
        caption: 'Opening the teak door straight ahead into Master Bedroom 1.',
      },
      {
        floor: 'second',
        x: 13.8, z: 9.8, eyeOffsetFt: 5.4,
        lookX: 6.2, lookZ: 6.6, lookYOffsetFt: 4.5,
        roomName: 'Master Bedroom 1',
        caption: 'Master Bedroom 1 (13\'6" × 13\'0") with plush king suite, 55" wall OLED, and warm cove glow.',
      },
      {
        floor: 'second',
        x: 13.6, z: 3.8, eyeOffsetFt: 5.3,
        lookX: 19.0, lookZ: 3.0, lookYOffsetFt: 4.5,
        roomName: 'Master Dressing',
        caption: 'Stepping directly from Master Bedroom 1 through the open arch into the Dressing vanity.',
      },
      {
        floor: 'second',
        x: 18.4, z: 3.8, eyeOffsetFt: 5.3,
        lookX: 24.8, lookZ: 3.0, lookYOffsetFt: 4.4,
        roomName: 'Master Bath 1 (8×5)',
        caption: 'Passing from Dressing into Master Bath 1 (8\' × 5\') — exact to the architectural plan.',
      },
      {
        floor: 'second',
        x: 23.0, z: 3.8, eyeOffsetFt: 5.3,
        lookX: 27.6, lookZ: 2.8, lookYOffsetFt: 4.4,
        roomName: 'Master Bath 1 (8×5)',
        caption: 'Spa-grade minimalist fixtures, backlit LED mirror, and frameless walk-in shower.',
      },
      {
        floor: 'second',
        x: 18.4, z: 3.8, eyeOffsetFt: 5.3,
        lookX: 13.6, lookZ: 4.4, lookYOffsetFt: 4.6,
        roomName: 'Returning to Foyer',
        caption: 'Walking back out of Master Suite 1 toward the central Master Foyer.',
      },
      {
        floor: 'second',
        x: 14.1, z: 3.8, eyeOffsetFt: 5.4,
        lookX: 14.1, lookZ: 15.8, lookYOffsetFt: 4.8,
        roomName: 'Master Bedroom 1',
        caption: 'Crossing Master Bedroom 1 back to the recessed suite foyer.',
      },
      {
        floor: 'second',
        x: 14.1, z: 16.2, eyeOffsetFt: 5.4,
        lookX: 14.1, lookZ: 22.8, lookYOffsetFt: 4.7,
        roomName: 'Master Suite 2 Entry',
        caption: 'Walking directly across the foyer through the door into Master Bedroom 2 (13\'6" × 12\'9").',
      },
      {
        floor: 'second',
        x: 13.4, z: 22.8, eyeOffsetFt: 5.4,
        lookX: 6.4, lookZ: 26.0, lookYOffsetFt: 4.5,
        roomName: 'Master Bedroom 2',
        caption: 'East Master Suite featuring private A-Bath (9\' × 5\') to the right and Wide Gallery ahead.',
      },
      {
        floor: 'second',
        x: 10.5, z: 20.8, eyeOffsetFt: 5.3,
        lookX: 8.5, lookZ: 16.2, lookYOffsetFt: 4.4,
        roomName: 'Master Bath 2 (9×5)',
        caption: 'Glancing into the dedicated A-Bath (9\' × 5\') positioned strictly off Master Bedroom 2.',
      },
      {
        floor: 'second',
        x: 14.1, z: 21.4, eyeOffsetFt: 5.4,
        lookX: 14.1, lookZ: 16.2, lookYOffsetFt: 4.8,
        roomName: 'Returning to Lobby',
        caption: 'Stepping back through the Master Foyer into the Lobby.',
      },
      {
        floor: 'second',
        x: 14.1, z: 16.4, eyeOffsetFt: 5.4,
        lookX: 18.4, lookZ: 17.5, lookYOffsetFt: 4.8,
        roomName: 'Lobby Crossing',
        caption: 'Walking back out to visit the Meditation Room and Wide Sit Out.',
      },
      {
        floor: 'second',
        x: 18.2, z: 17.8, eyeOffsetFt: 5.4,
        lookX: 18.4, lookZ: 26.0, lookYOffsetFt: 4.8,
        roomName: 'East Corridor',
        caption: 'Heading toward the tranquil North-East Meditation Room.',
      },
      {
        floor: 'second',
        x: 18.2, z: 25.6, eyeOffsetFt: 5.3,
        lookX: 25.5, lookZ: 26.2, lookYOffsetFt: 4.6,
        roomName: 'Meditation Room',
        caption: 'Glass door opens to the serene 6\'6" × 8\'0" Meditation Room with warm backlit altar.',
      },
      {
        floor: 'second',
        x: 22.2, z: 25.8, eyeOffsetFt: 5.3,
        lookX: 27.8, lookZ: 26.2, lookYOffsetFt: 4.5,
        roomName: 'Meditation Sanctuary',
        caption: 'Raised teak platform, sculptural brass lotus motif, and peaceful floor seating.',
      },
      {
        floor: 'second',
        x: 18.0, z: 25.8, eyeOffsetFt: 5.4,
        lookX: 18.2, lookZ: 33.8, lookYOffsetFt: 4.7,
        roomName: 'Wide Sit Out Entry',
        caption: 'Stepping out through the glass balcony door onto the Wide Sit Out.',
      },
      {
        floor: 'second',
        x: 18.6, z: 33.8, eyeOffsetFt: 5.4,
        lookX: 25.5, lookZ: 33.8, lookYOffsetFt: 4.4,
        roomName: 'Wide Sit Out',
        caption: 'Elevated 13\'3" × 7\'9" outdoor Sit Out lounge with teak armchairs and glowing soffit lights.',
      },
      // --- WALK BACK TO SECOND FLOOR STAIRCASE & CLIMB CONTINUOUSLY TO TERRACE ---
      {
        floor: 'second',
        x: 18.1, z: 25.6, eyeOffsetFt: 5.4,
        lookX: 18.1, lookZ: 15.0, lookYOffsetFt: 4.9,
        roomName: 'Toward Terrace Stairs',
        caption: 'Walking back past the Lobby to ascend the top U-staircase to the Open Sky Terrace.',
      },
      {
        floor: 'second',
        x: 18.1, z: 15.0, footYFt: 22.5, isStairClimb: true, eyeOffsetFt: 5.4,
        lookX: 18.1, lookZ: 7.6, lookYOffsetFt: 6.2,
        roomName: 'Stairs to Terrace',
        caption: 'Climbing the sunlit U-staircase up toward the rooftop terrace tower.',
      },
      {
        floor: 'second',
        x: 18.1, z: 7.6, footYFt: 26.0, isStairClimb: true, eyeOffsetFt: 5.4,
        lookX: 27.2, lookZ: 7.6, lookYOffsetFt: 6.2,
        roomName: 'Upper Landing 1',
        caption: 'Turning smoothly across the upper stairwell atrium.',
      },
      {
        floor: 'second',
        x: 27.5, z: 7.6, footYFt: 29.5, isStairClimb: true, eyeOffsetFt: 5.4,
        lookX: 27.5, lookZ: 15.5, lookYOffsetFt: 6.2,
        roomName: 'Upper Landing 2',
        caption: 'Climbing the final steps into the Terrace Mumty landing.',
      },
      {
        floor: 'terrace',
        x: 27.5, z: 15.4, footYFt: 33.0, isStairClimb: true, eyeOffsetFt: 5.4,
        lookX: 18.2, lookZ: 16.4, lookYOffsetFt: 5.0,
        roomName: 'Terrace Mumty',
        caption: 'Arriving at the top staircase tower — turning toward the Open Sky Terrace doorway.',
      },

      // --- TERRACE FLOOR ---
      {
        floor: 'terrace',
        x: 18.2, z: 16.0, eyeOffsetFt: 5.4,
        lookX: 18.0, lookZ: 24.0, lookYOffsetFt: 5.0,
        roomName: 'Terrace Doorway',
        caption: 'Swinging open the headroom door to step out onto the panoramic Open Terrace.',
      },
      {
        floor: 'terrace',
        x: 18.2, z: 22.4, eyeOffsetFt: 5.5,
        lookX: 10.5, lookZ: 15.0, lookYOffsetFt: 5.2,
        roomName: 'Open Sky Terrace',
        caption: 'Expansive travertine terrace deck with lush planters and architectural parapet lighting.',
      },
      {
        floor: 'terrace',
        x: 13.6, z: 20.5, eyeOffsetFt: 5.5,
        lookX: 9.2, lookZ: 12.5, lookYOffsetFt: 5.2,
        roomName: 'Timber Pergola Lounge',
        caption: 'Warm teak pergola with integrated LED rails shading the evening terrace sofa lounge.',
      },
      {
        floor: 'terrace',
        x: 20.5, z: 28.0, eyeOffsetFt: 5.5,
        lookX: 16.0, lookZ: 37.5, lookYOffsetFt: 5.0,
        roomName: 'East Terrace View',
        caption: 'Welcome home to Jivane Residence — modern minimalist luxury across all four floors.',
      },
    ],
  },

  {
    id: 'tour-floor-ground',
    category: 'floor',
    floor: 'ground',
    title: 'Ground Floor Walkthrough',
    subtitle: 'Parking · Otta · Hall · Ground Bedroom · Bath/WC · Kitchen & Pooja',
    durationSec: 32,
    keyframes: [
      { floor: 'ground', x: 28.6, z: 36.2, lookX: 23.0, lookZ: 24.0, roomName: 'Stilt Parking', caption: 'Walking past the SUV and scooters inside the tiled Stilt Parking.' },
      { floor: 'ground', x: 28.6, z: 21.8, lookX: 22.0, lookZ: 17.5, roomName: 'Otta Steps', caption: 'Turning toward the broad stone Entrance Otta steps.' },
      { floor: 'ground', x: 27.6, z: 17.6, lookX: 20.6, lookZ: 15.2, roomName: 'Entrance Otta', caption: 'Climbing smoothly onto the elevated Otta verandah.' },
      { floor: 'ground', x: 20.6, z: 17.4, lookX: 21.5, lookZ: 8.5, roomName: 'Main Double Door', caption: 'Main teak double doors open into the Ground Floor Hall.' },
      { floor: 'ground', x: 20.6, z: 11.6, lookX: 23.2, lookZ: 4.2, roomName: 'Ground Hall', caption: 'Ground Hall (12\'6" × 14\'6") with U-shaped neutral sofas and warm cove ceiling.' },
      { floor: 'ground', x: 18.8, z: 12.6, lookX: 13.8, lookZ: 12.6, roomName: 'Hall Archway', caption: 'Walking through the open hallway arch toward the private wing.' },
      { floor: 'ground', x: 14.3, z: 12.6, lookX: 13.8, lookZ: 7.5, roomName: 'Bedroom Entry', caption: 'Approaching the South-West Ground Bedroom doorway.' },
      { floor: 'ground', x: 14.2, z: 8.8, lookX: 6.2, lookZ: 5.4, roomName: 'Ground Bedroom', caption: 'Ground Bedroom (13\'6" × 10\'0") with backlit headboard and warm wood planks.' },
      { floor: 'ground', x: 14.3, z: 12.6, lookX: 14.5, lookZ: 20.5, roomName: 'Bath & WC Passage', caption: 'Passing the dedicated Bath, WC, and external floating wash basin.' },
      { floor: 'ground', x: 14.6, z: 20.4, lookX: 9.8, lookZ: 26.8, roomName: 'Ground Kitchen', caption: 'Entering the South-East modular Kitchen with quartz countertops.' },
      { floor: 'ground', x: 11.8, z: 23.8, lookX: 14.4, lookZ: 28.0, roomName: 'Pooja Mandir', caption: 'East-facing Pooja Mandir corner bathed in warm architectural LED light.' },
    ],
  },

  {
    id: 'tour-floor-first',
    category: 'floor',
    floor: 'first',
    title: 'First Floor Walkthrough',
    subtitle: 'Wide Gallery · Living Hall · Kitchen-Dining · Bedroom · Attached Bath',
    durationSec: 32,
    keyframes: [
      { floor: 'first', x: 23.2, z: 34.0, lookX: 18.4, lookZ: 29.8, roomName: 'Wide Gallery', caption: 'Standing on the East-facing Wide Gallery (13\'3" × 7\'9") with glass railing.' },
      { floor: 'first', x: 18.3, z: 32.2, lookX: 19.8, lookZ: 23.5, roomName: 'Main Entrance', caption: 'Walking cleanly through the First Floor main doorway into the Hall.' },
      { floor: 'first', x: 18.8, z: 25.4, lookX: 24.2, lookZ: 20.5, roomName: 'First Floor Hall', caption: 'First Floor Hall (12\'6" × 14\'9") with fluted wood TV wall and recessed lighting.' },
      { floor: 'first', x: 19.4, z: 18.2, lookX: 11.0, lookZ: 18.0, roomName: 'Open Archway', caption: 'Gliding through the grand open arch into Kitchen cum Dining.' },
      { floor: 'first', x: 14.0, z: 18.2, lookX: 9.8, lookZ: 25.0, roomName: 'Kitchen cum Dining', caption: '6-seater dining table, modular L-shaped kitchen, and East Pooja niche.' },
      { floor: 'first', x: 14.2, z: 13.2, lookX: 13.8, lookZ: 8.0, roomName: 'Bedroom Doorway', caption: 'Entering the South-West First Floor Bedroom.' },
      { floor: 'first', x: 13.4, z: 8.2, lookX: 6.0, lookZ: 5.4, roomName: 'First Floor Bedroom', caption: 'King bed suite with backlit fluted headboard and wardrobe wall.' },
      { floor: 'first', x: 14.0, z: 4.2, lookX: 20.5, lookZ: 3.4, roomName: 'Ensuite Threshold', caption: 'Opening the private doorway directly into Attached Bath (7\' × 5\').' },
      { floor: 'first', x: 18.6, z: 3.8, lookX: 22.0, lookZ: 2.5, roomName: 'Attached Bath (7×5)', caption: 'Blueprint-accurate private A-Bath separated by a solid wall from C-Bath.' },
    ],
  },

  {
    id: 'tour-floor-second',
    category: 'floor',
    floor: 'second',
    title: 'Second Floor Walkthrough',
    subtitle: 'Lobby · M-Bed 1 + Dressing + Bath · M-Bed 2 + Bath + Gallery · Meditation · Sit Out',
    durationSec: 40,
    keyframes: [
      { floor: 'second', x: 19.6, z: 16.8, lookX: 25.5, lookZ: 18.8, roomName: 'Second Floor Lobby', caption: 'Upstairs Family Lobby (12\'6" × 8\'0") with sculptural accent chairs.' },
      { floor: 'second', x: 14.1, z: 16.2, lookX: 14.1, lookZ: 10.0, roomName: 'Master Suite 1 Entry', caption: 'Entering Master Bedroom 1 from the recessed Master Suite Foyer.' },
      { floor: 'second', x: 13.8, z: 9.6, lookX: 6.0, lookZ: 6.6, roomName: 'Master Bedroom 1', caption: 'Master Bedroom 1 (13\'6" × 13\'0") with warm wood tones and indirect cove glow.' },
      { floor: 'second', x: 13.6, z: 3.8, lookX: 19.2, lookZ: 3.0, roomName: 'Master Dressing', caption: 'Walking through the open arch into the Master Dressing vanity.' },
      { floor: 'second', x: 18.4, z: 3.8, lookX: 25.0, lookZ: 3.0, roomName: 'Master Bath 1 (8×5)', caption: 'Direct transition from Dressing into Master Bath 1 (8\' × 5\').' },
      { floor: 'second', x: 23.0, z: 3.8, lookX: 27.6, lookZ: 2.8, roomName: 'Master Bath 1 (8×5)', caption: 'Minimalist honed stone bathroom with walk-in glass rain shower.' },
      { floor: 'second', x: 18.4, z: 3.8, lookX: 13.6, lookZ: 4.5, roomName: 'Master Dressing', caption: 'Returning smoothly through Master Bedroom 1 to the recessed Master Foyer.' },
      { floor: 'second', x: 14.1, z: 3.8, lookX: 14.1, lookZ: 15.8, roomName: 'Master Bedroom 1', caption: 'Walking across Master Bedroom 1 back to the foyer.' },
      { floor: 'second', x: 14.1, z: 16.2, lookX: 14.1, lookZ: 22.8, roomName: 'Master Suite 2 Entry', caption: 'Crossing directly into the East Master Bedroom (13\'6" × 12\'9").' },
      { floor: 'second', x: 13.4, z: 22.8, lookX: 6.2, lookZ: 26.2, roomName: 'Master Bedroom 2', caption: 'Front Master Suite with king bed, full wardrobe, and dual bath & balcony doors.' },
      { floor: 'second', x: 10.5, z: 20.8, lookX: 8.0, lookZ: 16.0, roomName: 'Master Bath 2 Entry', caption: 'Turning into the dedicated A-Bath (9\' × 5\') opening exclusively from M-Bed 2.' },
      { floor: 'second', x: 9.8, z: 16.8, lookX: 4.5, lookZ: 16.2, roomName: 'Master Bath 2 (9×5)', caption: 'Private 9\' × 5\' luxury bath positioned cleanly between both master suites.' },
      { floor: 'second', x: 10.5, z: 20.8, lookX: 14.0, lookZ: 21.4, roomName: 'Master Bedroom 2', caption: 'Walking back out to visit the Meditation Room and Wide Sit Out.' },
      { floor: 'second', x: 14.1, z: 21.4, lookX: 14.1, lookZ: 16.2, roomName: 'Master Foyer Return', caption: 'Stepping back through the Master Foyer.' },
      { floor: 'second', x: 14.1, z: 16.4, lookX: 18.4, lookZ: 17.5, roomName: 'Lobby Corridor', caption: 'Crossing back to the North-East wing.' },
      { floor: 'second', x: 18.2, z: 17.8, lookX: 18.4, lookZ: 26.8, roomName: 'East Corridor', caption: 'Approaching the Meditation Room glass doorway.' },
      { floor: 'second', x: 18.2, z: 25.6, lookX: 25.8, lookZ: 26.2, roomName: 'Meditation Room', caption: 'Glass door opens to the serene North-East Meditation Room (6\'6" × 8\'0").' },
      { floor: 'second', x: 22.2, z: 25.8, lookX: 27.6, lookZ: 26.2, roomName: 'Meditation Room', caption: 'Quiet teak platform and backlit sanctuary altar.' },
      { floor: 'second', x: 18.0, z: 25.8, lookX: 18.4, lookZ: 34.0, roomName: 'Sit Out Threshold', caption: 'Stepping out through the glass door to the Wide Sit Out.' },
      { floor: 'second', x: 18.6, z: 33.8, lookX: 25.8, lookZ: 34.0, roomName: 'Wide Sit Out', caption: 'Finishing on the breezy 13\'3" × 7\'9" East Wide Sit Out balcony.' },
    ],
  },

  {
    id: 'tour-floor-terrace',
    category: 'floor',
    floor: 'terrace',
    title: 'Terrace Floor Walkthrough',
    subtitle: 'Staircase Entry · Open Sky Deck · Timber Pergola Lounge · East View',
    durationSec: 18,
    keyframes: [
      { floor: 'terrace', x: 18.2, z: 16.0, lookX: 18.0, lookZ: 24.0, roomName: 'Terrace Entry', caption: 'Emerging from the staircase tower onto the Open Terrace.' },
      { floor: 'terrace', x: 18.2, z: 22.4, lookX: 10.0, lookZ: 14.0, roomName: 'Open Terrace Deck', caption: 'Expansive anti-skid travertine deck with lush perimeter planters.' },
      { floor: 'terrace', x: 13.6, z: 20.5, lookX: 9.2, lookZ: 12.2, roomName: 'Timber Pergola', caption: 'Architectural teak pergola with integrated LED rails and outdoor lounge.' },
      { floor: 'terrace', x: 13.4, z: 11.2, lookX: 17.5, lookZ: 3.5, roomName: 'West Deck & Store', caption: 'Clean view past the lounge toward the weatherproof rooftop Store.' },
      { floor: 'terrace', x: 13.6, z: 21.5, lookX: 20.5, lookZ: 28.0, roomName: 'Terrace Promenade', caption: 'Strolling around the staircase tower toward the front terrace deck.' },
      { floor: 'terrace', x: 20.8, z: 28.5, lookX: 16.0, lookZ: 37.5, roomName: 'East Terrace View', caption: 'Panoramic East views overlooking Nilanga Road, Deoni.' },
    ],
  },

  // --- INDIVIDUAL ROOM WALKTHROUGH TOURS ---
  {
    id: 'tour-room-gf-hall',
    category: 'room',
    floor: 'ground',
    title: 'Ground Hall (12\'6" × 14\'6")',
    subtitle: 'Arrival double doors, living sofas, fluted TV wall & warm cove',
    durationSec: 12,
    keyframes: [
      { floor: 'ground', x: 20.6, z: 17.4, lookX: 22.0, lookZ: 8.0, roomName: 'Main Entrance', caption: 'Entering from the Otta through the main double teak doors.' },
      { floor: 'ground', x: 20.6, z: 12.6, lookX: 23.0, lookZ: 4.5, roomName: 'Ground Hall', caption: 'U-shaped minimalist seating centered around a honed marble coffee table.' },
      { floor: 'ground', x: 24.4, z: 10.6, lookX: 21.0, lookZ: 4.0, roomName: 'Ground Hall', caption: 'Balanced ceiling tray with warm perimeter LED strips and recessed spots.' },
      { floor: 'ground', x: 20.4, z: 7.4, lookX: 26.2, lookZ: 14.5, roomName: 'TV Feature Wall', caption: 'Looking back across the marble floor to the floating fluted TV console.' },
    ],
  },
  {
    id: 'tour-room-gf-kitchen',
    category: 'room',
    floor: 'ground',
    title: 'Ground Kitchen & Pooja',
    subtitle: 'Vastu S-E modular kitchen, quartz counter & East Pooja Mandir',
    durationSec: 12,
    keyframes: [
      { floor: 'ground', x: 14.6, z: 20.2, lookX: 9.5, lookZ: 26.5, roomName: 'Ground Kitchen', caption: 'Stepping from the corridor into the South-East modular Kitchen.' },
      { floor: 'ground', x: 11.4, z: 23.2, lookX: 7.2, lookZ: 27.6, roomName: 'Modular Counter', caption: 'Under-cabinet LED strip lighting illuminating the quartz prep counter.' },
      { floor: 'ground', x: 11.8, z: 24.8, lookX: 14.4, lookZ: 28.0, roomName: 'Pooja Mandir', caption: 'East-facing Pooja Mandir corner with warm backlit jaali glow.' },
    ],
  },
  {
    id: 'tour-room-ff-hall',
    category: 'room',
    floor: 'first',
    title: 'First Hall & Wide Gallery',
    subtitle: 'East glass balcony flowing into the primary family Hall',
    durationSec: 13,
    keyframes: [
      { floor: 'first', x: 23.2, z: 34.0, lookX: 18.4, lookZ: 29.8, roomName: 'Wide Gallery', caption: 'Wide Gallery balcony with frameless glass railing and warm timber soffit.' },
      { floor: 'first', x: 18.3, z: 32.0, lookX: 20.0, lookZ: 23.0, roomName: 'Hall Entrance', caption: 'Walking smoothly through the main entrance door into the living Hall.' },
      { floor: 'first', x: 19.2, z: 25.4, lookX: 24.8, lookZ: 20.0, roomName: 'First Floor Hall', caption: 'Generous 12\'6" × 14\'9" living space with Italian marble & cove lighting.' },
      { floor: 'first', x: 23.4, z: 20.0, lookX: 16.5, lookZ: 23.4, roomName: 'Media Wall', caption: 'Full-height fluted teak TV wall on the central architectural spine.' },
    ],
  },
  {
    id: 'tour-room-ff-kitdin',
    category: 'room',
    floor: 'first',
    title: 'First Kitchen cum Dining',
    subtitle: '6-seater teak dining, L-shaped modular kitchen & Pooja niche',
    durationSec: 13,
    keyframes: [
      { floor: 'first', x: 18.4, z: 18.0, lookX: 11.0, lookZ: 17.0, roomName: 'Open Arch', caption: 'Walking from First Floor Hall through the wide dining archway.' },
      { floor: 'first', x: 14.2, z: 17.8, lookX: 9.8, lookZ: 15.8, roomName: 'Dining Zone', caption: '6-seater warm teak dining table beneath a linear brass pendant.' },
      { floor: 'first', x: 12.6, z: 22.0, lookX: 8.0, lookZ: 27.6, roomName: 'Modular Kitchen', caption: 'Handleless matte cabinetry, 4-burner hob, and under-cabinet LEDs.' },
      { floor: 'first', x: 11.4, z: 24.4, lookX: 14.4, lookZ: 28.0, roomName: 'Pooja Mandir', caption: 'Integrated East-facing Pooja Mandir corner in warm golden light.' },
    ],
  },
  {
    id: 'tour-room-ff-bed',
    category: 'room',
    floor: 'first',
    title: 'First Bed & Attached Bath',
    subtitle: 'Bedroom (13\'6" × 11\') walking directly into A-Bath (7\' × 5\')',
    durationSec: 13,
    keyframes: [
      { floor: 'first', x: 14.2, z: 13.0, lookX: 12.0, lookZ: 7.5, roomName: 'Bedroom Entry', caption: 'Stepping inside the First Floor Bedroom.' },
      { floor: 'first', x: 13.2, z: 8.6, lookX: 6.0, lookZ: 5.4, roomName: 'First Bedroom', caption: 'Warm wood flooring, backlit fluted headboard, and custom wardrobe.' },
      { floor: 'first', x: 14.0, z: 4.2, lookX: 20.0, lookZ: 3.6, roomName: 'A-Bath Doorway', caption: 'Stepping directly from Bedroom into its attached A-Bath (7\' × 5\').' },
      { floor: 'first', x: 18.6, z: 3.8, lookX: 22.2, lookZ: 2.5, roomName: 'Attached Bath (7×5)', caption: 'Stone vanity, backlit round mirror, and glass rain shower enclosure.' },
    ],
  },
  {
    id: 'tour-room-sf-mbed1',
    category: 'room',
    floor: 'second',
    title: 'Master Suite 1 + Dressing + Bath',
    subtitle: 'M-Bed 1 (13\'6" × 13\') flowing into Dressing & A-Bath (8\' × 5\')',
    durationSec: 15,
    keyframes: [
      { floor: 'second', x: 14.1, z: 16.2, lookX: 14.1, lookZ: 9.8, roomName: 'Master Suite 1 Entry', caption: 'Opening the door from the Master Foyer into the primary South-West Master Suite.' },
      { floor: 'second', x: 13.8, z: 9.6, lookX: 6.0, lookZ: 6.6, roomName: 'Master Bedroom 1', caption: 'Plush king bed, nightstands, warm wood planks, and recessed cove lighting.' },
      { floor: 'second', x: 13.6, z: 3.8, lookX: 19.2, lookZ: 2.8, roomName: 'Master Dressing', caption: 'Open threshold into the dedicated Dressing vanity niche.' },
      { floor: 'second', x: 18.4, z: 3.8, lookX: 25.0, lookZ: 3.0, roomName: 'Master Bath 1 Entry', caption: 'Direct blueprint passage from Dressing into Master Bath 1 (8\' × 5\').' },
      { floor: 'second', x: 23.0, z: 3.6, lookX: 27.8, lookZ: 2.6, roomName: 'Master Bath 1 (8×5)', caption: 'Spa-grade minimalist fixtures with soft recessed illumination.' },
    ],
  },
  {
    id: 'tour-room-sf-mbed2',
    category: 'room',
    floor: 'second',
    title: 'Master Suite 2 + A-Bath + Gallery',
    subtitle: 'M-Bed 2 (13\'6" × 12\'9"), private A-Bath (9\' × 5\') & East Gallery',
    durationSec: 16,
    keyframes: [
      { floor: 'second', x: 14.1, z: 16.2, lookX: 14.1, lookZ: 23.0, roomName: 'Master Suite 2 Entry', caption: 'Stepping from the Master Foyer inside the front East Master Suite.' },
      { floor: 'second', x: 13.6, z: 22.8, lookX: 6.2, lookZ: 26.2, roomName: 'Master Bedroom 2', caption: 'Upholstered king suite with backlit headboard and warm cove ceiling.' },
      { floor: 'second', x: 10.5, z: 20.8, lookX: 8.2, lookZ: 16.0, roomName: 'Master Bath 2 Door', caption: 'Entering its dedicated A-Bath (9\' × 5\') per architectural blueprint.' },
      { floor: 'second', x: 9.8, z: 16.8, lookX: 4.5, lookZ: 16.2, roomName: 'Master Bath 2 (9×5)', caption: 'Full honed stone vanity, wall-hung WC, and frameless walk-in shower.' },
      { floor: 'second', x: 10.5, z: 20.8, lookX: 13.8, lookZ: 29.0, roomName: 'Toward Wide Gallery', caption: 'Walking across the master suite toward the East balcony.' },
      { floor: 'second', x: 14.1, z: 30.8, lookX: 12.5, lookZ: 35.5, roomName: 'Gallery Threshold', caption: 'Glass balcony door opens onto the private Wide Gallery.' },
      { floor: 'second', x: 11.6, z: 35.0, lookX: 6.0, lookZ: 35.4, roomName: 'Wide Gallery (14\'3" × 5\')', caption: 'Breezy private balcony overlooking Nilanga Road.' },
    ],
  },
  {
    id: 'tour-room-sf-meditation',
    category: 'room',
    floor: 'second',
    title: 'Lobby, Meditation & Wide Sit Out',
    subtitle: 'Upstairs lounge, North-East sanctuary & East Sit Out balcony',
    durationSec: 15,
    keyframes: [
      { floor: 'second', x: 19.6, z: 18.2, lookX: 25.8, lookZ: 18.8, roomName: 'Second Floor Lobby', caption: 'Upstairs family lounge with five sculptural accent armchairs.' },
      { floor: 'second', x: 18.2, z: 25.6, lookX: 25.8, lookZ: 26.2, roomName: 'Meditation Entry', caption: 'Opening the glass door to the North-East Meditation Room.' },
      { floor: 'second', x: 22.2, z: 25.8, lookX: 27.6, lookZ: 26.2, roomName: 'Meditation Room', caption: 'Serene 6\'6" × 8\'0" sanctuary with warm teak platform and backlit arch.' },
      { floor: 'second', x: 18.0, z: 25.8, lookX: 18.4, lookZ: 33.8, roomName: 'Wide Sit Out Entry', caption: 'Stepping back through the corridor out to the Wide Sit Out.' },
      { floor: 'second', x: 18.6, z: 33.8, lookX: 25.8, lookZ: 34.0, roomName: 'Wide Sit Out', caption: 'Open 13\'3" × 7\'9" lounge balcony with teak armchairs and warm soffit LEDs.' },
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
  /** True right after a floor-change cut so the engine resets smoothing without flying through slabs */
  isFloorCut: boolean;
}

export interface TourChapter {
  label: string;
  floor: FloorId;
  progress01: number;
  keyframeIndex: number;
}

/** Computes cumulative arc-length progress [0..1] for each keyframe so walking pace feels natural & steady */
function computeTourTiming(tour: TourDefinition): number[] {
  const kfs = tour.keyframes;
  if (kfs.length <= 1) return [0];

  const weights: number[] = [0];
  let total = 0;
  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    const isContinuousStair = Boolean(a.isStairClimb && b.isStairClimb);
    const dy =
      (b.footYFt ?? getFloorElevationAt(b.floor, b.x, b.z)) -
      (a.footYFt ?? getFloorElevationAt(a.floor, a.x, a.z));
    // Non-stair floor cuts get a crisp short beat; continuous stair climbs scale by true 3D travel + rise
    const segWeight =
      a.floor !== b.floor && !isContinuousStair
        ? 3.2
        : Math.max(3.5, Math.hypot(b.x - a.x, b.z - a.z, Math.abs(dy) * 1.45));
    total += segWeight;
    weights.push(total);
  }
  return weights.map((w) => (total > 0 ? w / total : 0));
}

const TIMING_CACHE = new Map<string, number[]>();

function getTourTiming(tour: TourDefinition): number[] {
  let cached = TIMING_CACHE.get(tour.id);
  if (!cached) {
    cached = computeTourTiming(tour);
    TIMING_CACHE.set(tour.id, cached);
  }
  return cached;
}

/** Returns clean unique room chapters along a tour for one-click chapter jumping */
export function getTourChapters(tour: TourDefinition): TourChapter[] {
  const times = getTourTiming(tour);
  const chapters: TourChapter[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < tour.keyframes.length; i++) {
    const kf = tour.keyframes[i];
    const key = `${kf.floor}:${kf.roomName}`;
    if (seen.has(key)) continue;
    // Skip short utility connector beats when building chapter chips
    if (/Corridor|Return|Crossing|Threshold|Steps/i.test(kf.roomName) && tour.keyframes.length > 6) {
      continue;
    }
    seen.add(key);
    chapters.push({
      label: kf.roomName,
      floor: kf.floor,
      progress01: times[i],
      keyframeIndex: i,
    });
  }
  return chapters;
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

/**
 * Evaluates a Homeowner Walkthrough tour at normalized progress [0, 1].
 * Uses constant-speed arc-length piecewise-linear doorway routing so the camera
 * NEVER overshoots into walls, paired with gentle natural gaze transitions and
 * calm human walking eye cadence.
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
      isFloorCut: false,
    };
  }

  const times = getTourTiming(tour);
  let segIdx = 0;
  for (let i = 0; i < times.length - 1; i++) {
    if (clamped >= times[i] && clamped <= times[i + 1]) {
      segIdx = i;
      break;
    }
    if (clamped > times[i + 1]) {
      segIdx = i;
    }
  }

  const tStart = times[segIdx];
  const tEnd = times[segIdx + 1];
  const localT = tEnd > tStart ? Math.max(0, Math.min(1, (clamped - tStart) / (tEnd - tStart))) : 0;

  const k1: TourKeyframe = kfs[segIdx];
  const k2: TourKeyframe = kfs[segIdx + 1];

  // Compute 3D walking distance (including vertical stair climb!) so climbing speed feels natural
  const isContinuousStair = Boolean(k1.isStairClimb && k2.isStairClimb);

  // Only do a clean beat cut if two non-stair keyframes jump floors
  if (k1.floor !== k2.floor && !isContinuousStair) {
    const afterMid = localT >= 0.5;
    const active = afterMid ? k2 : k1;
    const base = active.footYFt ?? getFloorElevationAt(active.floor, active.x, active.z);
    const eyeOff = active.eyeOffsetFt ?? 5.4;
    return {
      floor: active.floor,
      x: active.x,
      z: active.z,
      eyeYFt: base + eyeOff,
      lookX: active.lookX,
      lookZ: active.lookZ,
      lookYFt: base + (active.lookYOffsetFt ?? 4.7),
      caption: afterMid
        ? active.caption
        : `Taking the staircase up to ${FLOOR_MAP[k2.floor].name}...`,
      roomName: afterMid ? active.roomName : `Staircase to ${FLOOR_MAP[k2.floor].shortName}`,
      keyframeIndex: afterMid ? segIdx + 1 : segIdx,
      isFloorCut: true,
    };
  }

  // Strictly linear walking position between doorway-verified waypoints (guarantees ZERO wall clipping!)
  const posT = localT;
  const x = k1.x + (k2.x - k1.x) * posT;
  const z = k1.z + (k2.z - k1.z) * posT;

  // Smooth natural human head-turn easing toward the room focal point
  const gazeT = easeInOutSine(localT);
  const lookX = k1.lookX + (k2.lookX - k1.lookX) * gazeT;
  const lookZ = k1.lookZ + (k2.lookZ - k1.lookZ) * gazeT;

  const eyeOff = (k1.eyeOffsetFt ?? 5.4) * (1 - gazeT) + (k2.eyeOffsetFt ?? 5.4) * gazeT;
  const lookOff =
    (k1.lookYOffsetFt ?? 4.7) * (1 - gazeT) + (k2.lookYOffsetFt ?? 4.7) * gazeT;

  // Smooth continuous vertical elevation interpolation when climbing stairs or transitioning across floor slabs
  const y1 = k1.footYFt ?? getFloorElevationAt(k1.floor, k1.x, k1.z);
  const y2 = k2.footYFt ?? getFloorElevationAt(k2.floor, k2.x, k2.z);
  const base =
    k1.footYFt !== undefined || k2.footYFt !== undefined
      ? y1 + (y2 - y1) * posT
      : getFloorElevationAt(k1.floor, x, z);

  // Calm, grounded human walking cadence (subtle vertical breath — steady on stairs too!)
  const walkSteps = clamped * tour.durationSec * (isContinuousStair ? 1.8 : 1.45) * Math.PI * 2;
  const stepBobFt = Math.sin(walkSteps) * (isContinuousStair ? 0.032 : 0.042);

  const activeFloor = isContinuousStair ? (localT < 0.72 ? k1.floor : k2.floor) : k1.floor;
  const captionKf = localT < 0.6 ? k1 : k2;
  return {
    floor: activeFloor,
    x,
    z,
    eyeYFt: base + eyeOff + stepBobFt,
    lookX,
    lookZ,
    lookYFt: base + lookOff + stepBobFt * 0.25,
    caption: captionKf.caption,
    roomName: captionKf.roomName,
    keyframeIndex: localT < 0.6 ? segIdx : segIdx + 1,
    isFloorCut: false,
  };
}

export function getTourById(id: string): TourDefinition {
  return TOURS.find((t) => t.id === id) ?? TOURS[0];
}

export function getFloorElevationDatum(floorId: FloorId): number {
  return FLOOR_MAP[floorId].elevationFt;
}
