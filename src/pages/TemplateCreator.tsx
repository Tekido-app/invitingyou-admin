import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { FabricCanvas } from "../components/editor/FabricCanvas";
import {
  Save,
  ArrowLeft,
  Image as ImageIcon,
  Type,
  Palette,
  Sticker,
} from "lucide-react";
import * as fabric from "fabric";
import api from "../services/api";
import {
  TextModule,
  BackgroundModule,
  StickersModule,
} from "../components/editor/modules";
import { ImageUploader } from "../components/editor/ImageUploader";
import { ColorPicker } from "../components/editor/ColorPicker";
import { TextToolbar } from "../components/editor/TextToolbar";
import type { ObjectProperties } from "../types/fabric";
import { getErrorMessage } from "../utils/errorHandler";

type ModuleType = "background" | "text" | "images" | "stickers";

interface Category {
  _id: string;
  name: string;
  slug: string;
  subcategories?: string[];
}

export const TemplateCreator = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [canvas, setCanvas] = useState<fabric.Canvas | null>(null);
  const [templateName, setTemplateName] = useState("");
  const [category, setCategory] = useState("birthday");
  const [subcategory, setSubcategory] = useState("");
  const [style, setStyle] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [selectedObject, setSelectedObject] =
    useState<fabric.FabricObject | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [activeModule, setActiveModule] = useState<ModuleType>("background");
  const [zoom, setZoom] = useState(0.85); // Added Zoom State
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [history, setHistory] = useState<string[]>([]);
  const [historyStep, setHistoryStep] = useState<number>(-1);
  const processingRef = useRef(false);
  const [categories, setCategories] = useState<Category[]>([]);

  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/api/categories");
        if (response.data.success && response.data.data) {
          setCategories(response.data.data);
          // Set default category if available
          if (response.data.data.length > 0 && !category) {
            setCategory(response.data.data[0].slug);
          }
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  const handleCanvasReady = (fabricCanvas: fabric.Canvas) => {
    setCanvas(fabricCanvas);
    saveHistory(fabricCanvas);

    // Set up history listeners
    const saveHandler = () => saveHistory(fabricCanvas);
    fabricCanvas.on("object:added", saveHandler);
    fabricCanvas.on("object:modified", saveHandler);
    fabricCanvas.on("object:removed", saveHandler);
  };

  const saveHistory = (fabricCanvas: fabric.Canvas) => {
    if (processingRef.current) return;
    const json = JSON.stringify(fabricCanvas.toJSON());
    setHistory((prev) => {
      const newHistory = prev.slice(0, historyStep + 1);
      return [...newHistory, json];
    });
    setHistoryStep((prev) => prev + 1);
  };

  const handleUndo = () => {
    if (historyStep <= 0 || !canvas) return;
    processingRef.current = true;
    const prevState = history[historyStep - 1];
    canvas.loadFromJSON(JSON.parse(prevState)).then(() => {
      canvas.renderAll();
      setHistoryStep(historyStep - 1);
      processingRef.current = false;
    });
  };

  const handleRedo = () => {
    if (historyStep >= history.length - 1 || !canvas) return;
    processingRef.current = true;
    const nextState = history[historyStep + 1];
    canvas.loadFromJSON(JSON.parse(nextState)).then(() => {
      canvas.renderAll();
      setHistoryStep(historyStep + 1);
      processingRef.current = false;
    });
  };

  const handleSelectionChange = (activeObject: fabric.FabricObject | null) => {
    setSelectedObject(activeObject);
  };

  const handleTextUpdate = (properties: ObjectProperties) => {
    if (!canvas || !selectedObject) return;
    selectedObject.set(properties);
    canvas.renderAll();
    saveHistory(canvas);
    setSelectedObject(selectedObject);
  };

  const handleSaveTemplate = async () => {
    if (!canvas) {
      alert("Canvas not initialized");
      return;
    }

    if (!templateName.trim()) {
      alert("Please provide a template name");
      return;
    }

    setIsSaving(true);
    setSaveStatus("saving");

    try {
      const designData = canvas.toJSON();

      // Generate thumbnail
      const thumbnail = canvas.toDataURL({
        format: "png",
        quality: 0.7,
        multiplier: 0.3,
      });

      const payload: {
        name: string;
        category: string;
        designData: object;
        thumbnail: string;
        features: string[];
        isPremium: boolean;
        subcategory?: string;
        style?: string;
      } = {
        name: templateName.trim(),
        category,
        designData,
        thumbnail,
        features: ["Customizable text", "Editable elements"],
        isPremium,
      };

      if (subcategory) payload.subcategory = subcategory;
      if (style) payload.style = style;

      const response = await api.post("/api/templates", payload);

      if (response.data.success) {
        setSaveStatus("saved");
        await queryClient.invalidateQueries({ queryKey: ["templates"] });
        setTimeout(() => {
          navigate("/templates");
        }, 1500);
      }
    } catch (error: unknown) {
      console.error("Failed to save template:", error);
      setSaveStatus("error");
      alert(getErrorMessage(error) || "Failed to save template");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const getSaveButtonContent = () => {
    switch (saveStatus) {
      case "saving":
        return (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
            Saving...
          </>
        );
      case "saved":
        return "✓ Saved!";
      case "error":
        return "✗ Error";
      default:
        return (
          <>
            <Save className="w-4 h-4 mr-2" />
            Save Template
          </>
        );
    }
  };

  const getSaveButtonClass = () => {
    const base =
      "px-6 py-2 rounded-sm font-medium flex items-center transition-colors";
    switch (saveStatus) {
      case "saved":
        return `${base} bg-green-600 text-white`;
      case "error":
        return `${base} bg-red-600 text-white`;
      default:
        return `${base} bg-brand-orange text-white hover:bg-brand-orange/90 disabled:opacity-50`;
    }
  };

  return (
    <div className="h-screen bg-gray-100 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16">
          <div className="flex items-center justify-between h-full">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate("/templates")}
                className="p-2 hover:bg-gray-100 rounded-sm transition-colors"
                title="Back to Templates"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-brand-mirage">
                  Template Creator
                </h1>
                <p className="text-xs text-gray-500">
                  Design a new invitation template
                </p>
              </div>
            </div>
            <button
              onClick={handleSaveTemplate}
              disabled={isSaving}
              className={getSaveButtonClass()}
            >
              {getSaveButtonContent()}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Settings & Tools */}
        <div className="w-80 bg-[#1e1e1e] border-r border-[#333] flex flex-col overflow-y-auto custom-scrollbar text-white shrink-0">
          <div className="p-4 space-y-6">
            {/* Template Info */}
            <div>
              <h2 className="text-sm font-bold text-gray-400 uppercase mb-4">
                Template Details
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    value={templateName}
                    onChange={(e) => setTemplateName(e.target.value)}
                    placeholder="e.g., Summer Birthday Party"
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  >
                    {categories.length > 0 ? (
                      categories.map((cat) => (
                        <option
                          key={cat._id}
                          value={cat.slug}
                          className="text-black"
                        >
                          {cat.name}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="birthday" className="text-black">
                          Birthday
                        </option>
                        <option value="wedding" className="text-black">
                          Wedding
                        </option>
                        <option value="baby-shower" className="text-black">
                          Baby Shower
                        </option>
                        <option value="party" className="text-black">
                          Party
                        </option>
                        <option value="holiday" className="text-black">
                          Holiday
                        </option>
                        <option value="christmas" className="text-black">
                          Christmas
                        </option>
                        <option value="other" className="text-black">
                          Other
                        </option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2">
                    Subcategory
                  </label>
                  <select
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  >
                    <option value="" className="text-black">
                      Select...
                    </option>
                    {(() => {
                      const selectedCategory = categories.find(
                        (cat) => cat.slug === category
                      );
                      if (
                        selectedCategory?.subcategories &&
                        selectedCategory.subcategories.length > 0
                      ) {
                        return selectedCategory.subcategories.map((sub) => (
                          <option
                            key={sub}
                            value={sub.toLowerCase()}
                            className="text-black"
                          >
                            {sub}
                          </option>
                        ));
                      }
                      // Fallback to default subcategories
                      return (
                        <>
                          <option value="kids" className="text-black">
                            Kids
                          </option>
                          <option value="teen" className="text-black">
                            Teen
                          </option>
                          <option value="adult" className="text-black">
                            Adult
                          </option>
                          <option value="formal" className="text-black">
                            Formal
                          </option>
                          <option value="casual" className="text-black">
                            Casual
                          </option>
                          <option value="milestone" className="text-black">
                            Milestone
                          </option>
                          <option value="themed" className="text-black">
                            Themed
                          </option>
                        </>
                      );
                    })()}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2">
                    Style
                  </label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  >
                    <option value="" className="text-black">
                      Select...
                    </option>
                    <option value="modern" className="text-black">
                      Modern
                    </option>
                    <option value="classic" className="text-black">
                      Classic
                    </option>
                    <option value="playful" className="text-black">
                      Playful
                    </option>
                    <option value="elegant" className="text-black">
                      Elegant
                    </option>
                    <option value="minimalist" className="text-black">
                      Minimalist
                    </option>
                    <option value="vintage" className="text-black">
                      Vintage
                    </option>
                    <option value="festive" className="text-black">
                      Festive
                    </option>
                  </select>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isPremium"
                    checked={isPremium}
                    onChange={(e) => setIsPremium(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 text-brand-orange focus:ring-brand-orange"
                  />
                  <label
                    htmlFor="isPremium"
                    className="ml-2 text-sm text-white"
                  >
                    Premium Template
                  </label>
                </div>
              </div>
            </div>

            <div className="h-px bg-gray-700" />

            {/* Module Selector */}
            <div>
              <h2 className="text-sm font-bold text-gray-400 uppercase mb-4">
                Design Tools
              </h2>
              <div className="space-y-2">
                <button
                  onClick={() => setActiveModule("background")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm transition-colors ${
                    activeModule === "background"
                      ? "bg-brand-orange text-white"
                      : "bg-white/10 text-gray-300 hover:bg-white/20"
                  }`}
                >
                  <Palette className="w-5 h-5" />
                  <span className="font-medium">Background</span>
                </button>
                <button
                  onClick={() => setActiveModule("text")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm transition-colors ${
                    activeModule === "text"
                      ? "bg-brand-orange text-white"
                      : "bg-white/10 text-gray-300 hover:bg-white/20"
                  }`}
                >
                  <Type className="w-5 h-5" />
                  <span className="font-medium">Text</span>
                </button>
                <button
                  onClick={() => setActiveModule("images")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm transition-colors ${
                    activeModule === "images"
                      ? "bg-brand-orange text-white"
                      : "bg-white/10 text-gray-300 hover:bg-white/20"
                  }`}
                >
                  <ImageIcon className="w-5 h-5" />
                  <span className="font-medium">Images</span>
                </button>
                <button
                  onClick={() => setActiveModule("stickers")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm transition-colors ${
                    activeModule === "stickers"
                      ? "bg-brand-orange text-white"
                      : "bg-white/10 text-gray-300 hover:bg-white/20"
                  }`}
                >
                  <Sticker className="w-5 h-5" />
                  <span className="font-medium">Stickers</span>
                </button>
              </div>
            </div>

            <div className="h-px bg-gray-700" />

            {/* Module Content */}
            <div className="min-h-[300px]">
              {activeModule === "background" && (
                <BackgroundModule
                  canvas={canvas}
                  onBackgroundChanged={() => canvas && saveHistory(canvas)}
                />
              )}
              {activeModule === "text" && (
                <TextModule
                  canvas={canvas}
                  onTextAdded={() => canvas && saveHistory(canvas)}
                />
              )}
              {activeModule === "images" && (
                <ImageUploader
                  canvas={canvas}
                  onImageAdded={() => canvas && saveHistory(canvas)}
                />
              )}
              {activeModule === "stickers" && (
                <StickersModule
                  canvas={canvas}
                  onStickerAdded={() => canvas && saveHistory(canvas)}
                />
              )}
            </div>

            <div className="h-px bg-gray-700" />

            {/* Undo/Redo */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleUndo}
                disabled={historyStep <= 0}
                className={`py-2 px-3 text-sm font-medium rounded-sm transition-all ${
                  historyStep <= 0
                    ? "bg-white/5 text-gray-600 cursor-not-allowed"
                    : "bg-white/10 text-gray-300 hover:bg-white/20"
                }`}
              >
                Undo
              </button>
              <button
                onClick={handleRedo}
                disabled={historyStep >= history.length - 1}
                className={`py-2 px-3 text-sm font-medium rounded-sm transition-all ${
                  historyStep >= history.length - 1
                    ? "bg-white/5 text-gray-600 cursor-not-allowed"
                    : "bg-white/10 text-gray-300 hover:bg-white/20"
                }`}
              >
                Redo
              </button>
            </div>

            {/* Tips */}
            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-sm">
              <h3 className="font-semibold text-sm mb-2 text-blue-300">
                💡 Tips
              </h3>
              <ul className="text-xs space-y-1 text-blue-400/80">
                <li>• Start with a background color or image</li>
                <li>• Add text placeholders users can edit</li>
                <li>• Use consistent fonts and colors</li>
                <li>• Keep designs clean and readable</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 bg-brand-cream relative overflow-hidden flex flex-col items-center justify-center bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:16px_16px]">
          <div
            className="relative shadow-2xl rounded-sm overflow-hidden bg-white ring-1 ring-black/5 origin-center transition-transform duration-200"
            style={{ transform: `scale(${zoom})` }}
          >
            <FabricCanvas
              designData={undefined}
              onCanvasReady={handleCanvasReady}
              onSelectionChange={handleSelectionChange}
            />
          </div>

          {/* Zoom Controls */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur shadow-lg rounded-full px-4 py-2 flex items-center gap-4 z-50">
            <button
              onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
              className="hover:text-brand-orange transition-colors"
            >
              -
            </button>
            <span className="text-xs font-mono w-12 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))}
              className="hover:text-brand-orange transition-colors"
            >
              +
            </button>
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        <div className="w-80 bg-[#1e1e1e] border-l border-[#333] flex flex-col overflow-y-auto custom-scrollbar text-white shrink-0 h-full">
          <div className="p-4 space-y-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
              Properties
            </h3>

            {/* Text Toolbar - shows when text is selected */}
            {selectedObject && selectedObject.type === "i-text" && (
              <TextToolbar
                selectedObject={selectedObject}
                onUpdate={handleTextUpdate}
              />
            )}

            <ColorPicker
              selectedObject={selectedObject}
              onUpdate={handleTextUpdate}
            />

            {!selectedObject && (
              <div className="text-center py-10">
                <div className="bg-gray-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                  <Palette className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-sm text-gray-400">
                  Select an item to edit its properties
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
