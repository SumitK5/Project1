import React from 'react';
import { Compass, Footprints, Focus, Play, X } from 'lucide-react';
import {
  FLOORS,
  FLOOR_MAP,
  PLOT_DEPTH_FT,
  PLOT_WIDTH_FT,
  PROJECT_INFO,
} from '../architecture/blueprints';
import { TOURS } from '../architecture/tours';
import { FloorId } from '../architecture/types';

interface BlueprintNavigatorProps {
  open: boolean;
  activeFloor: FloorId;
  playerBpX: number;
  playerBpZ: number;
  playerYaw: number;
  onClose: () => void;
  onSelectFloor: (floor: FloorId) => void;
  onTeleportRoom: (roomId: string, mode: 'walk' | 'orbit') => void;
  onPlayTour: (tourId: string) => void;
}

export const BlueprintNavigator: React.FC<BlueprintNavigatorProps> = ({
  open,
  activeFloor,
  playerBpX,
  playerBpZ,
  playerYaw,
  onClose,
  onSelectFloor,
  onTeleportRoom,
  onPlayTour,
}) => {
  if (!open) return null;

  const floorSpec = FLOOR_MAP[activeFloor];
  const floorTour = TOURS.find((t) => t.category === 'floor' && t.floor === activeFloor);

  // Map blueprint feet into the drawn plan area inside the attached CAD border
  const normU = 0.13 + (Math.max(0, Math.min(PLOT_WIDTH_FT, playerBpX)) / PLOT_WIDTH_FT) * 0.72;
  const normV = 0.105 + (Math.max(0, Math.min(PLOT_DEPTH_FT, playerBpZ)) / PLOT_DEPTH_FT) * 0.625;
  const deg = (-playerYaw * 180) / Math.PI;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Architectural Floor Plan Navigator"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 pointer-events-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] bg-[#16171A] border border-white/12 rounded-xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#F4F2EE] truncate">
              Architectural Blueprint Navigator — {floorSpec.name}
            </h2>
            <p className="text-xs text-white/55 truncate">
              {PROJECT_INFO.client} · {PROJECT_INFO.engineer} · {PROJECT_INFO.plotLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Blueprint Navigator"
            className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Floor Tabs */}
        <div className="flex items-center justify-between gap-3 px-5 py-2.5 border-b border-white/10 bg-[#121316] overflow-x-auto">
          <div className="flex items-center gap-1.5">
            {FLOORS.map((fl) => (
              <button
                key={fl.id}
                type="button"
                onClick={() => onSelectFloor(fl.id)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  fl.id === activeFloor
                    ? 'bg-[#D4A65A] text-[#141518] font-semibold'
                    : 'bg-white/5 text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                {fl.name}
              </button>
            ))}
          </div>

          {floorTour && (
            <button
              type="button"
              onClick={() => {
                onPlayTour(floorTour.id);
                onClose();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/15 text-xs font-medium text-[#F4F2EE] whitespace-nowrap shrink-0 transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-[#D4A65A]" />
              <span>Play {floorSpec.shortName} Home Tour</span>
            </button>
          )}
        </div>

        {/* Body: CAD Blueprint Canvas + Interactive Room Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0 overflow-hidden">
          {/* Left: Official CAD Blueprint Image with Interactive Room Pins & Live Position */}
          <div className="lg:col-span-7 bg-[#0E0F11] p-4 flex items-center justify-center overflow-auto">
            <div className="relative inline-block max-h-[66vh] rounded-lg overflow-hidden border border-white/15 bg-white">
              <img
                src={`${import.meta.env.BASE_URL}${floorSpec.blueprintImage.replace(/^\/+/, '')}`}
                alt={`${floorSpec.name} CAD Architectural Blueprint`}
                referrerPolicy="no-referrer"
                className="block max-h-[64vh] w-auto object-contain select-none"
              />

              {/* Live Player / Camera Radar Position */}
              <div
                title="Current 3D Camera Position"
                style={{
                  left: `${normU * 100}%`,
                  top: `${normV * 100}%`,
                  transform: `translate(-50%, -50%) rotate(${deg}deg)`,
                }}
                className="absolute w-5 h-5 pointer-events-none z-20"
              >
                <div className="w-5 h-5 rounded-full bg-[#141518] border-2 border-[#D4A65A] flex items-center justify-center shadow">
                  <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[7px] border-b-[#D4A65A] -mt-0.5" />
                </div>
              </div>

              {/* Interactive Room Hotspots directly on Blueprint */}
              {floorSpec.rooms.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    onTeleportRoom(room.id, 'walk');
                    onClose();
                  }}
                  style={{
                    left: `${room.blueprintPin.u * 100}%`,
                    top: `${room.blueprintPin.v * 100}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  title={`Walk into ${room.name} (${room.dimensionsLabel})`}
                  className="absolute z-10 px-2 py-0.5 rounded bg-[#141518]/90 hover:bg-[#D4A65A] text-[#F4F2EE] hover:text-[#141518] border border-[#D4A65A]/80 text-[10px] font-semibold whitespace-nowrap shadow transition-colors cursor-pointer"
                >
                  {room.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Segregated Room Directory for Active Floor */}
          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col min-h-0">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between text-xs text-white/60">
              <span>{floorSpec.rooms.length} Spaces on {floorSpec.name}</span>
              <span className="flex items-center gap-1 text-[#D4A65A]">
                <Compass className="w-3.5 h-3.5" />
                East Facing
              </span>
            </div>

            <div className="flex-1 overflow-y-auto arch-scroll p-3 space-y-2">
              {floorSpec.rooms.map((room) => (
                <div
                  key={room.id}
                  className="p-3 rounded-lg bg-[#1D1E22] border border-white/8 hover:border-[#D4A65A]/40 transition-colors"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#F4F2EE]">{room.name}</h3>
                    <span className="font-mono-num text-xs text-[#D4A65A] shrink-0">
                      {room.dimensionsLabel}
                    </span>
                  </div>
                  <p className="text-xs text-white/55 mt-1 leading-relaxed">
                    {room.description}
                  </p>
                  <div className="flex items-center gap-2 mt-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onTeleportRoom(room.id, 'walk');
                        onClose();
                      }}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#D4A65A] hover:bg-[#E0B76F] text-[#141518] text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Footprints className="w-3.5 h-3.5" />
                      <span>Walk Here</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onTeleportRoom(room.id, 'orbit');
                        onClose();
                      }}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white/8 hover:bg-white/14 text-[#F4F2EE] text-xs font-medium transition-colors whitespace-nowrap"
                    >
                      <Focus className="w-3.5 h-3.5" />
                      <span>Inspect 3D</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
