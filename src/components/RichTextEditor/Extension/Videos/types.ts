// Defines the structure of a subtitle track.
// Maps directly to HTML5 <track> tag requirements.
export interface SubtitleTrack {
  src: string; // URL to the .vtt file
  label: string; // Human-readable language name (e.g., "English")
  srclang: string; // Standard language code (e.g., "en")
}

// Defines the attributes stored within the Tiptap document for a video/audio node.
// This represents the single source of truth for the node's state.
export interface VideoAttributes {
  src: string; // URL of the media file or iframe embed source
  type: 'embed' | 'hosted'; // 'embed' for oEmbed iframes, 'hosted' for native <video> tags
  mediaType: 'video' | 'audio'; // Determines if we render a video player or an audio player
  poster?: string; // Optional URL for a thumbnail image shown before playback
  width?: number | string; // Width of the container (e.g., 600 or "100%")
  align?: 'left' | 'center' | 'right' | 'full'; // Alignment position affecting the CSS wrapper
  autoplay?: boolean; // Native HTML5 behavior: auto-start playback (usually requires muted)
  loop?: boolean; // Native HTML5 behavior: restart upon finishing
  controls?: boolean; // Native HTML5 behavior: display browser playback controls
  muted?: boolean; // Native HTML5 behavior: start video without sound
  subtitles?: SubtitleTrack[]; // Associated closed-caption tracks for accessibility
}

// Defines the static configuration options passed when initializing the extension in the editor.
export interface VideoExtensionOptions {
  inline: boolean; // Whether the video node behaves as an inline or block element
  HTMLAttributes: Record<string, any>; // Default HTML attributes applied to the outer wrapper
  resizeHandleClass?: string; // Custom class for resize handles
  resizeBorderClass?: string; // Custom class for resize border
  resizeHandleStyle?: Record<string, string>; // Custom style for resize handles
  resizeBorderStyle?: Record<string, string>; // Custom style for resize border
}
