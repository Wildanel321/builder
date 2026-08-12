import { Project } from '../../types/editor';

export function exportProjectToHTML(project: Project): string {
  const defaultPage = project.pages[0];
  if (!defaultPage) return '<h1>No pages in project</h1>';

  // Generate CSS Keyframes for data-driven animations
  const animationKeyframes = `
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes slideIn {
  from { transform: translateY(40px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
@keyframes zoomIn {
  from { transform: scale(0.6); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
@keyframes bounce {
  0%, 100%, 20%, 50%, 80% { transform: translateY(0); }
  40% { transform: translateY(-20px); }
  60% { transform: translateY(-10px); }
}
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-6px); }
  20%, 40%, 60%, 80% { transform: translateX(6px); }
}
@keyframes heartbeat {
  0%, 100%, 30%, 70% { transform: scale(1); }
  15%, 45% { transform: scale(1.15); }
}
  `;

  // Compile elements HTML & styles for all pages
  let pagesHTML = '';
  let customCSS = '';

  project.pages.forEach((page, pIdx) => {
    const isFirstPage = pIdx === 0;
    
    // Page style
    const bgStyle = page.settings.background.type === 'color' 
      ? `background-color: ${page.settings.background.color || '#ffffff'};` 
      : `background-color: #ffffff;`;

    pagesHTML += `
      <!-- Page: ${page.name} -->
      <div 
        id="${page.id}" 
        class="page-container" 
        style="width: ${page.width}px; height: ${page.height}px; ${bgStyle} ${isFirstPage ? 'display: block;' : 'display: none;'}"
      >
    `;

    page.elements.forEach((el) => {
      const isVisible = el.visible !== false;
      const elIdClass = `el-${el.id}`;
      
      // Compute element base styles
      let elStyle = `
        position: absolute;
        left: ${el.x}px;
        top: ${el.y}px;
        width: ${el.width}px;
        height: ${el.height}px;
        transform: rotate(${el.rotation}deg);
        opacity: ${el.opacity};
        z-index: ${el.zIndex || 1};
        display: ${isVisible ? 'block' : 'none'};
      `;

      // Specific styles
      if (el.type === 'text' || el.type === 'heading') {
        elStyle += `
          font-family: ${el.style?.fontFamily || 'Arial'}, sans-serif;
          font-size: ${el.style?.fontSize || 16}px;
          color: ${el.style?.fill || '#000000'};
          text-align: ${el.style?.align || 'left'};
          font-weight: ${el.style?.fontWeight || 'normal'};
          font-style: ${el.style?.fontStyle || 'normal'};
          line-height: 1.3;
          word-wrap: break-word;
        `;
      } else if (el.type === 'rectangle') {
        elStyle += `
          background-color: ${el.style?.fill || '#cccccc'};
          border: ${el.style?.strokeWidth || 0}px solid ${el.style?.stroke || '#333333'};
          border-radius: ${el.style?.borderRadius || 0}px;
        `;
      } else if (el.type === 'circle') {
        elStyle += `
          background-color: ${el.style?.fill || '#e2e8f0'};
          border: ${el.style?.strokeWidth || 0}px solid ${el.style?.stroke || '#94a3b8'};
          border-radius: 50%;
        `;
      } else if (el.type === 'button') {
        elStyle += `
          background-color: ${el.style?.fill || '#ff4f81'};
          border-radius: ${el.style?.borderRadius || 8}px;
          color: ${el.style?.textColor || '#ffffff'};
          font-family: ${el.style?.fontFamily || 'Arial'}, sans-serif;
          font-size: ${el.style?.fontSize || 16}px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          user-select: none;
          border: none;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
          transition: transform 0.1s ease, filter 0.1s ease;
        `;
      } else if (el.type === 'divider') {
        elStyle += `
          border-top: ${el.style?.strokeWidth || 2}px solid ${el.style?.fill || '#cbd5e1'};
        `;
      }

      customCSS += `
        .${elIdClass} {
          ${elStyle}
        }
      `;

      // Apply keyframes classes if animation is defined
      if (el.animation) {
        const anim = el.animation;
        const isLoop = ['pulse', 'float', 'shake', 'heartbeat'].includes(anim.type);
        customCSS += `
          .${elIdClass}.animate-active {
            animation-name: ${anim.type};
            animation-duration: ${anim.duration}ms;
            animation-delay: ${anim.delay}ms;
            animation-fill-mode: both;
            animation-timing-function: ${anim.easing || 'ease'};
            animation-iteration-count: ${isLoop ? 'infinite' : '1'};
          }
        `;
      }

      // Render tags
      let innerHTML = '';
      if (el.type === 'text' || el.type === 'heading') {
        innerHTML = (el.content?.text || '').replace(/\n/g, '<br/>');
        pagesHTML += `<div id="${el.id}" class="${elIdClass} element-node animate-active" data-interactions='${JSON.stringify(el.interactions || [])}'>${innerHTML}</div>`;
      } else if (el.type === 'button') {
        innerHTML = el.content?.text || 'Click';
        pagesHTML += `<button id="${el.id}" class="${elIdClass} element-node animate-active" data-interactions='${JSON.stringify(el.interactions || [])}'>${innerHTML}</button>`;
      } else if (el.type === 'rectangle' || el.type === 'circle' || el.type === 'divider') {
        pagesHTML += `<div id="${el.id}" class="${elIdClass} element-node animate-active" data-interactions='${JSON.stringify(el.interactions || [])}'></div>`;
      } else if (el.type === 'image') {
        pagesHTML += `<img id="${el.id}" src="${el.content?.src || ''}" class="${elIdClass} element-node animate-active" data-interactions='${JSON.stringify(el.interactions || [])}' alt="Image" />`;
      } else if (el.type === 'video') {
        pagesHTML += `<video id="${el.id}" src="${el.content?.url || ''}" class="${elIdClass} element-node animate-active" autoplay loop muted playsinline style="object-fit: cover;" data-interactions='${JSON.stringify(el.interactions || [])}'></video>`;
      } else if (el.type === 'audio') {
        pagesHTML += `<audio id="${el.id}" src="${el.content?.url || ''}" class="element-node animate-active" autoplay loop style="display:none;"></audio>`;
      }
    });

    pagesHTML += `</div>`;
  });

  // Confetti script injection (Standalone single file, fallback to CDN if online, else simple text)
  const confettiCDN = `<script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>`;

  // Export full HTML template
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${project.name || 'Confess Studio Builder'}</title>
  
  <!-- Font loaders -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&family=Pacifico&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
  
  <style>
    /* Reset & Styles */
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      background-color: #121214;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      overflow: hidden;
      font-family: 'Outfit', sans-serif;
    }
    
    #canvas-wrapper {
      position: relative;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
      border-radius: 12px;
      overflow: hidden;
      transform-origin: center center;
      flex-shrink: 0;
    }
    
    .page-container {
      position: relative;
      overflow: hidden;
      display: none;
    }
    
    /* Animation Keyframes */
    ${animationKeyframes}
    
    /* Dynamic elements stylesheet */
    ${customCSS}

    /* Button hover styles */
    button:hover {
      filter: brightness(1.05);
      transform: rotate(inherit) scale(1.02);
    }
    button:active {
      transform: rotate(inherit) scale(0.98);
    }
  </style>
</head>
<body>

  <div id="canvas-wrapper">
    ${pagesHTML}
  </div>

  <!-- Confetti script loader -->
  ${confettiCDN}

  <!-- Standalone Website Builder Interaction Runtime -->
  <script>
    document.addEventListener('DOMContentLoaded', () => {
      const wrapper = document.getElementById('canvas-wrapper');
      const baseWidth = ${defaultPage.width};
      const baseHeight = ${defaultPage.height};
      
      // 1. RESPONSIVE LAYOUT AUTOSCALER
      function scaleCanvas() {
        const winWidth = window.innerWidth;
        const winHeight = window.innerHeight;
        
        // Compute best fit scale
        const scale = Math.min(winWidth / baseWidth, winHeight / baseHeight) * 0.95;
        
        // Limit max scale to 1 (don't stretch on large screen)
        const finalScale = Math.min(scale, 1);
        
        wrapper.style.width = baseWidth + 'px';
        wrapper.style.height = baseHeight + 'px';
        wrapper.style.transform = 'scale(' + finalScale + ')';
      }
      
      window.addEventListener('resize', scaleCanvas);
      scaleCanvas();
      
      // 2. INTERACTION ENGINE
      const pages = document.querySelectorAll('.page-container');
      const nodes = document.querySelectorAll('.element-node');
      
      // Navigate to target page
      function navigateTo(pageId) {
        pages.forEach(p => {
          if (p.id === pageId) {
            p.style.display = 'block';
            
            // Sync body background to match page background
            const pageBg = p.style.backgroundColor;
            if (pageBg) {
              document.body.style.backgroundColor = pageBg;
            }
            
            // Re-trigger animations on entering page
            p.querySelectorAll('.element-node').forEach(node => {
              node.classList.remove('animate-active');
              void node.offsetWidth; // Trigger reflow
              node.classList.add('animate-active');
            });
          } else {
            p.style.display = 'none';
          }
        });
      }

      // Execute Action Array
      function executeActions(actions) {
        actions.forEach(action => {
          const target = document.getElementById(action.targetId);
          
          switch(action.type) {
            case 'show':
              if (target) {
                target.style.display = 'block';
                // Trigger confetti if it is the romantic YES message
                if (action.targetId === 'rom-happy-msg' && typeof confetti === 'function') {
                  confetti({
                    particleCount: 150,
                    spread: 80,
                    origin: { y: 0.6 }
                  });
                }
              }
              break;
            case 'hide':
              if (target) target.style.display = 'none';
              break;
            case 'toggle':
              if (target) {
                if (target.style.display === 'none') {
                  target.style.display = 'block';
                } else {
                  target.style.display = 'none';
                }
              }
              break;
            case 'animate':
              if (target && action.animation) {
                target.classList.remove('animate-active');
                // Remove custom classes
                target.style.animationName = action.animation;
                target.style.animationIterationCount = '1';
                target.style.animationDuration = '800ms';
                target.style.animationDelay = '0ms';
                void target.offsetWidth;
                target.classList.add('animate-active');
              }
              break;
            case 'navigate':
              if (action.pageId) {
                navigateTo(action.pageId);
              }
              break;
            case 'openUrl':
              if (action.url) {
                window.open(action.url, '_blank');
              }
              break;
            case 'playAudio':
              // Play background or item audio
              console.log('Play audio action called for:', action.targetId);
              break;
          }
        });
      }
      
      // Wire event listeners based on element config metadata
      nodes.forEach(node => {
        const interactionData = node.getAttribute('data-interactions');
        if (!interactionData) return;
        
        try {
          const configs = JSON.parse(interactionData);
          configs.forEach(cfg => {
            if (cfg.event === 'click') {
              node.addEventListener('click', () => {
                executeActions(cfg.actions);
              });
            } else if (cfg.event === 'hover') {
              node.addEventListener('mouseenter', () => {
                executeActions(cfg.actions);
              });
            }
          });
        } catch(e) {
          console.error('Error parsing interactions for element:', node.id, e);
        }
      });
      
      // Initialize first page animations and background
      navigateTo('${defaultPage.id}');

      // 3. SET VOLUMES & INTERACTION PLAYBACKS
      const mediaElements = document.querySelectorAll('audio, video');
      function initMedia() {
        mediaElements.forEach(el => {
          const volAttr = el.getAttribute('data-volume');
          if (volAttr !== null) {
            const vol = parseFloat(volAttr) / 100;
            el.volume = vol;
            if (vol > 0 && el.tagName === 'VIDEO') {
              // Unmute video on interaction if volume is set
              (el as HTMLVideoElement).muted = false;
            }
          }
          (el as HTMLMediaElement).play().catch(() => {});
        });
      }

      initMedia();
      document.addEventListener('click', () => {
        initMedia();
      }, { once: true });
    });
  </script>
</body>
</html>`;
}
