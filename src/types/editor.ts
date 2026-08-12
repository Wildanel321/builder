/* eslint-disable @typescript-eslint/no-explicit-any */

export type ElementType =
  | 'text'
  | 'heading'
  | 'image'
  | 'button'
  | 'rectangle'
  | 'circle'
  | 'divider'
  | 'container'
  | 'icon'
  | 'video'
  | 'audio'
  | 'spacer';

export interface AnimationConfig {
  type: string; // e.g. 'fadeIn', 'slideIn', 'zoomIn', 'pulse', 'float', 'shake'
  duration: number; // in milliseconds
  delay: number; // in milliseconds
  easing: string; // e.g. 'linear', 'ease-in-out', 'cubic-bezier(...)'
}

export type InteractionEvent = 'click' | 'hover' | 'pageLoad';

export type InteractionActionType =
  | 'show'
  | 'hide'
  | 'toggle'
  | 'animate'
  | 'navigate'
  | 'openUrl'
  | 'playAudio';

export interface InteractionAction {
  type: InteractionActionType;
  targetId?: string; // ID of the target element (for show, hide, toggle, animate, playAudio)
  url?: string; // URL to open (for openUrl)
  pageId?: string; // ID of the page to navigate to (for navigate)
  animation?: string; // Animation type to trigger (for animate)
}

export interface InteractionConfig {
  event: InteractionEvent;
  actions: InteractionAction[];
}

export interface VisualElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  zIndex: number;
  locked?: boolean;
  visible?: boolean;
  style?: Record<string, any>;
  content?: Record<string, any>;
  animation?: AnimationConfig;
  interactions?: InteractionConfig[];
}

export interface PageSettings {
  background: {
    type: 'color' | 'image' | 'gradient';
    color?: string;
    image?: string;
    gradient?: string;
  };
}

export interface Page {
  id: string;
  name: string;
  width: number;
  height: number;
  settings: PageSettings;
  elements: VisualElement[];
}

export interface ProjectSettings {
  responsiveMode: 'desktop' | 'tablet' | 'mobile';
  breakpoints: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
  globalAudio?: string; // Optional background music URL
  loopAudio?: boolean;
}

export interface Project {
  id: string;
  name: string;
  pages: Page[];
  settings: ProjectSettings;
}
