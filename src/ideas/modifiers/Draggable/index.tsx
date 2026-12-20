import { ReactNode, useCallback, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RayGrab } from "@react-three/xr";
import { Group } from "three";

export type DraggableProps = {
  children: ReactNode | ReactNode[];
  enabled?: boolean;
  onDragStart?: (target: Group) => void;
  onDrag?: (target: Group) => void;
  onDragEnd?: (target: Group) => void;
};

/**
 * Ray/controller-driven object manipulation for native 3D editor tools.
 *
 * RayGrab preserves the controller-relative transform while the user holds
 * the XR select input. The callbacks expose the live Three.js group so the
 * owning editor can route changes through its existing transform/history API.
 */
export function Draggable({
  children,
  enabled = true,
  onDragStart,
  onDrag,
  onDragEnd,
}: DraggableProps) {
  const target = useRef<Group>(null);
  const dragging = useRef(false);

  const handleStart = useCallback(() => {
    if (!enabled || !target.current) return;
    dragging.current = true;
    onDragStart?.(target.current);
  }, [enabled, onDragStart]);

  const handleEnd = useCallback(() => {
    if (!dragging.current || !target.current) return;
    dragging.current = false;
    onDragEnd?.(target.current);
  }, [onDragEnd]);

  useFrame(() => {
    if (dragging.current && target.current) {
      onDrag?.(target.current);
    }
  });

  if (!enabled) {
    return <group>{children}</group>;
  }

  return (
    <RayGrab
      ref={target}
      onSelectStart={handleStart}
      onSelectEnd={handleEnd}
    >
      {children}
    </RayGrab>
  );
}
