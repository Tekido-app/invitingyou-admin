import { useEffect, useRef, useState, useCallback } from "react";
import * as fabric from "fabric";

interface FabricCanvasProps {
  designData?: object;
  onCanvasReady?: (canvas: fabric.Canvas) => void;
  onSelectionChange?: (activeObject: fabric.FabricObject | null) => void;
}

/**
 * FabricCanvas Component - Stable fixed-size implementation
 * Uses fixed 600x800 canvas size for reliable IText editing
 */
export const FabricCanvas = ({
  designData,
  onCanvasReady,
  onSelectionChange,
}: FabricCanvasProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const fabricRef = useRef<fabric.Canvas | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Store callbacks in refs to avoid re-initialization loops
  const onCanvasReadyRef = useRef(onCanvasReady);
  const onSelectionChangeRef = useRef(onSelectionChange);

  // Update refs when props change
  useEffect(() => {
    onCanvasReadyRef.current = onCanvasReady;
    onSelectionChangeRef.current = onSelectionChange;
  }, [onCanvasReady, onSelectionChange]);

  // Fixed canvas dimensions
  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 800;

  // Initialize Fabric.js canvas - runs only once
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || fabricRef.current) return;

    // Create canvas element
    const canvasEl = document.createElement("canvas");
    canvasEl.width = CANVAS_WIDTH;
    canvasEl.height = CANVAS_HEIGHT;
    canvasEl.style.display = "block";
    wrapper.appendChild(canvasEl);

    const initTimer = setTimeout(() => {
      try {
        const canvas = new fabric.Canvas(canvasEl, {
          width: CANVAS_WIDTH,
          height: CANVAS_HEIGHT,
          backgroundColor: "#ffffff",
          selection: true,
          preserveObjectStacking: true,
        });

        fabricRef.current = canvas;

        // Selection handlers - use refs to get latest callbacks
        canvas.on("selection:created", (e) => {
          onSelectionChangeRef.current?.(e.selected?.[0] || null);
        });
        canvas.on("selection:updated", (e) => {
          onSelectionChangeRef.current?.(e.selected?.[0] || null);
        });
        canvas.on("selection:cleared", () => {
          onSelectionChangeRef.current?.(null);
        });

        setIsReady(true);
        onCanvasReadyRef.current?.(canvas);
      } catch (err) {
        console.error("Failed to initialize Fabric canvas:", err);
      }
    }, 100);

    return () => {
      clearTimeout(initTimer);
      if (fabricRef.current) {
        fabricRef.current.dispose();
        fabricRef.current = null;
      }
      while (wrapper.firstChild) {
        wrapper.removeChild(wrapper.firstChild);
      }
      setIsReady(false);
    };
  }, []); // Empty deps - only run once

  // Load design data
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!designData || !isReady || !fabricRef.current || loadedRef.current) {
      return;
    }

    loadedRef.current = true;
    const canvas = fabricRef.current;

    canvas
      .loadFromJSON(designData)
      .then(() => {
        canvas.requestRenderAll();
      })
      .catch((err: Error) => {
        console.error("Failed to load design data:", err);
      });
  }, [designData, isReady]);

  return (
    <div className="w-full h-full bg-gray-200 flex items-center justify-center overflow-auto">
      {/* Loading spinner */}
      {!isReady && (
        <div className="absolute flex items-center justify-center z-10">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      )}

      {/* Canvas wrapper - fixed size */}
      <div
        ref={wrapperRef}
        className="bg-white shadow-lg flex-shrink-0"
        style={{
          width: CANVAS_WIDTH,
          height: CANVAS_HEIGHT,
        }}
      />
    </div>
  );
};
