import React, { useRef, useState } from 'react';
import { DoorOpen } from 'lucide-react';

interface MobileJoystickProps {
  visible: boolean;
  dockCollapsed: boolean;
  nearbyDoor: { id: string; label: string; isOpen: boolean } | null;
  onMove: (strafeX: number, forwardY: number) => void;
  onLookDelta: (dYaw: number, dPitch: number) => void;
  onToggleNearbyDoor: () => void;
}

const MAX_RADIUS = 40;

export const MobileJoystick: React.FC<MobileJoystickProps> = ({
  visible,
  dockCollapsed,
  nearbyDoor,
  onMove,
  onLookDelta,
  onToggleNearbyDoor,
}) => {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const baseRef = useRef<HTMLDivElement>(null);
  const movePointerId = useRef<number | null>(null);
  const lookPointerId = useRef<number | null>(null);
  const lastLookPos = useRef({ x: 0, y: 0 });

  if (!visible) return null;

  const updateStick = (clientX: number, clientY: number) => {
    const rect = baseRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnob({ x: dx, y: dy });
    // +dx = strafe right, -dy = move forward
    onMove(dx / MAX_RADIUS, -dy / MAX_RADIUS);
  };

  const handleStickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    movePointerId.current = e.pointerId;
    updateStick(e.clientX, e.clientY);
  };

  const handleStickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (movePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateStick(e.clientX, e.clientY);
  };

  const handleStickUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (movePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    movePointerId.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const handleLookDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    lookPointerId.current = e.pointerId;
    lastLookPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    const dx = e.clientX - lastLookPos.current.x;
    const dy = e.clientY - lastLookPos.current.y;
    lastLookPos.current = { x: e.clientX, y: e.clientY };
    onLookDelta(dx * 0.006, dy * 0.0048);
  };

  const handleLookUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    lookPointerId.current = null;
  };

  const bottomClass = dockCollapsed ? 'bottom-16' : 'bottom-56';

  return (
    <>
      {/* Left Thumb Movement Joystick */}
      <div
        className={`fixed ${bottomClass} left-5 z-30 flex flex-col items-center gap-1.5 pointer-events-auto transition-all`}
        data-testid="mobile-joystick"
      >
        <div
          ref={baseRef}
          role="application"
          aria-label="Walkthrough movement joystick"
          onPointerDown={handleStickDown}
          onPointerMove={handleStickMove}
          onPointerUp={handleStickUp}
          onPointerCancel={handleStickUp}
          className="relative w-28 h-28 rounded-full bg-[#141518]/85 border border-white/20 flex items-center justify-center touch-none cursor-grab active:cursor-grabbing shadow-lg"
        >
          {/* Directional subtle crosshairs */}
          <div className="absolute inset-3 rounded-full border border-dashed border-white/15 pointer-events-none" />
          <span className="absolute top-1.5 text-[10px] font-medium text-white/45 pointer-events-none">
            W
          </span>
          <span className="absolute bottom-1.5 text-[10px] font-medium text-white/45 pointer-events-none">
            S
          </span>
          <span className="absolute left-2 text-[10px] font-medium text-white/45 pointer-events-none">
            A
          </span>
          <span className="absolute right-2 text-[10px] font-medium text-white/45 pointer-events-none">
            D
          </span>
          {/* Movable Thumb Knob */}
          <div
            style={{ transform: `translate3d(${knob.x}px, ${knob.y}px, 0)` }}
            className="w-11 h-11 rounded-full bg-[#D4A65A] border-2 border-[#151619] shadow-md pointer-events-none"
          />
        </div>
        <span className="text-[11px] font-medium text-white/75 bg-[#141518]/85 px-2 py-0.5 rounded">
          Walk Stick
        </span>
      </div>

      {/* Right Thumb Look Pad + Door Toggle */}
      <div
        className={`fixed ${bottomClass} right-5 z-30 flex flex-col items-end gap-2.5 pointer-events-auto transition-all`}
      >
        {nearbyDoor && (
          <button
            type="button"
            onClick={onToggleNearbyDoor}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#D4A65A] text-[#141518] text-xs font-semibold shadow-lg hover:bg-[#E0B76F] transition-colors whitespace-nowrap"
          >
            <DoorOpen className="w-4 h-4 shrink-0" />
            <span>{nearbyDoor.isOpen ? 'Close Door' : 'Open Door'}</span>
          </button>
        )}

        <div
          role="application"
          aria-label="Touch pad to look around"
          onPointerDown={handleLookDown}
          onPointerMove={handleLookMove}
          onPointerUp={handleLookUp}
          onPointerCancel={handleLookUp}
          className="w-28 h-28 rounded-full bg-[#141518]/75 border border-white/20 flex flex-col items-center justify-center text-center touch-none cursor-move shadow-lg"
        >
          <span className="text-[11px] font-medium text-white/80 pointer-events-none">
            Drag Look
          </span>
          <span className="text-[10px] text-white/45 pointer-events-none">
            360° View
          </span>
        </div>
      </div>
    </>
  );
};
