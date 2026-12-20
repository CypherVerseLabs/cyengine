
import { ReactNode, useCallback, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RayGrab } from "@react-three/xr";
import { Group, Vector3Tuple } from "three";

export type DraggableProps = {
  children: ReactNode | ReactNode[];

  enabled?: boolean;

  // Keep the draggable group aligned with the saved editor transform.
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  scale?: Vector3Tuple;

  name?: string;
  visible?: boolean;

  // Expose the actual group so editor gizmos and XR use the same object.
  groupRef?: (target: Group | null) => void;

  onDragStart?: (target: Group) => void;
  onDrag?: (target: Group) => void;
  onDragEnd?: (target: Group) => void;
};

/**
 * Native XR grab modifier.
 *
 * RayGrab handles controller-relative grabbing.
 * The owning editor remains responsible for scene state and history.
 */
export function Draggable({
  children,
  enabled = true,
  position,
  rotation,
  scale,
  name,
  visible = true,
  groupRef,
  onDragStart,
  onDrag,
  onDragEnd,
}: DraggableProps) {
  const target = useRef<Group | null>(null);
  const dragging = useRef(false);

  // Keep the editor's group reference synchronized with the actual
  // RayGrab group, including when XR grabbing is disabled.
  const setTargetRef = useCallback(
    (node: Group | null) => {
      target.current = node;
      groupRef?.(node);
    },
    [groupRef]
  );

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

  // Report live group transforms while the controller is holding the object.
  useFrame(() => {
    if (dragging.current && target.current) {
      onDrag?.(target.current);
    }
  });

  const groupProps = {
    ref: setTargetRef,
    name,
    position,
    rotation,
    scale,
    visible,
  };

  if (!enabled) {
    return <group {...groupProps}>{children}</group>;
  }

  return (
    <RayGrab
      {...groupProps}
      onSelectStart={handleStart}
      onSelectEnd={handleEnd}
    >
      {children}
    </RayGrab>
  );
}
