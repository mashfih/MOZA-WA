export type FontId =
  | "playfair"
  | "outfit"
  | "cormorant"
  | "nunito"
  | "space_grotesk"
  | "lora"
  | "jetbrains";

export interface FontOption {
  id: FontId;
  name: string;
  category: "Editorial Serif" | "Modern Clean" | "Classical Heritage" | "Warm Humanist" | "Contemporary Grotesk" | "Literary Press" | "Archival Monospace";
  description: string;
  headingFont: string;
  bodyFont: string;
  previewTitle: string;
  previewSubtitle: string;
  tags: string[];
}

export const FONT_OPTIONS: FontOption[] = [
  {
    id: "playfair",
    name: "Playfair & Jakarta",
    category: "Editorial Serif",
    description: "Refined, high-contrast editorial serif paired with modern geometric body",
    headingFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    previewTitle: "Biryani & Spice Caravans",
    previewSubtitle: "The culinary legacy of Old Dhaka & Awadh court recipes",
    tags: ["Editorial", "High Contrast", "Gourmet"],
  },
  {
    id: "outfit",
    name: "Outfit & Pure Sans",
    category: "Modern Clean",
    description: "Ultra-spacious, crisp Scandinavian sans with high legibility",
    headingFont: "'Outfit', system-ui, sans-serif",
    bodyFont: "'Outfit', system-ui, sans-serif",
    previewTitle: "Modern Gastronomy Feed",
    previewSubtitle: "Airy, open typography for seamless recipe exploration",
    tags: ["Clean", "Spacious", "Minimalist"],
  },
  {
    id: "cormorant",
    name: "Cormorant & Lora",
    category: "Classical Heritage",
    description: "Graceful antique serif reminiscent of historical gastronomic codices",
    headingFont: "'Cormorant Garamond', Garamond, serif",
    bodyFont: "'Lora', Georgia, serif",
    previewTitle: "Centuries of Culinary Lineage",
    previewSubtitle: "Unraveling disputed origins and ancestral clay-pot methods",
    tags: ["Artisan", "Literary", "Manuscript"],
  },
  {
    id: "nunito",
    name: "Nunito Rounded",
    category: "Warm Humanist",
    description: "Soft, organic, rounded curves offering a warm, inviting kitchen ambiance",
    headingFont: "'Nunito', sans-serif",
    bodyFont: "'Nunito', sans-serif",
    previewTitle: "Comforting Hearth & Stews",
    previewSubtitle: "Beloved family formulas, golden ratios, and shared tables",
    tags: ["Warm", "Friendly", "Comforting"],
  },
  {
    id: "space_grotesk",
    name: "Space Grotesk",
    category: "Contemporary Grotesk",
    description: "Sharp, architectural typography with avant-garde editorial character",
    headingFont: "'Space Grotesk', sans-serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    previewTitle: "Sovereign Heritage Archives",
    previewSubtitle: "Precision mapping of culinary migration and golden proportions",
    tags: ["Contemporary", "Bold", "Architectural"],
  },
  {
    id: "lora",
    name: "Lora Book Press",
    category: "Literary Press",
    description: "Classic typography inspired by timeless culinary press and cookbooks",
    headingFont: "'Lora', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    previewTitle: "Chronicles of Spice & Fire",
    previewSubtitle: "In-depth historical treatises and sovereign regional secrets",
    tags: ["Book", "Readable", "Balanced"],
  },
  {
    id: "jetbrains",
    name: "JetBrains Monospace",
    category: "Archival Monospace",
    description: "Technical, grid-aligned monospace suited for precise kitchen ratios and metric data",
    headingFont: "'JetBrains Mono', monospace",
    bodyFont: "'JetBrains Mono', monospace",
    previewTitle: "FORMULA RATIOS & METRICS",
    previewSubtitle: "Exact spice percentages, temperature curves, and chemical notes",
    tags: ["Technical", "Archival", "Precise"],
  },
];
