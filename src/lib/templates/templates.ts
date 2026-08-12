import { Project } from '../../types/editor';

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  thumbnail: string; // Emoji representing thumbnail
  project: Project;
}

export const TEMPLATES: Template[] = [
  {
    id: 'romantic-confession',
    name: 'Romantic Confession',
    description: 'A beautiful, multi-page confess letter with a surprise button and confetti.',
    category: 'Love',
    thumbnail: '💖',
    project: {
      id: 'romantic-confession-project',
      name: 'Be Mine? 💖',
      pages: [
        {
          id: 'rom-p1',
          name: 'The Envelope 💌',
          width: 800,
          height: 600,
          settings: {
            background: { type: 'color', color: '#fff5f7' }
          },
          elements: [
            {
              id: 'rom-h1',
              type: 'heading',
              x: 100,
              y: 180,
              width: 600,
              height: 80,
              rotation: 0,
              opacity: 1,
              zIndex: 1,
              style: {
                fontSize: 38,
                fontFamily: 'Playfair Display',
                fill: '#e11d48',
                align: 'center',
                fontWeight: 'bold'
              },
              content: { text: 'You have a secret letter... 💌' },
              animation: { type: 'pulse', duration: 1500, delay: 300, easing: 'ease-in-out' }
            },
            {
              id: 'rom-t1',
              type: 'text',
              x: 150,
              y: 280,
              width: 500,
              height: 60,
              rotation: 0,
              opacity: 1,
              zIndex: 2,
              style: {
                fontSize: 18,
                fontFamily: 'Outfit',
                fill: '#f43f5e',
                align: 'center'
              },
              content: { text: 'Someone wrote a special confess letter specifically for you. Click below to open.' }
            },
            {
              id: 'rom-btn1',
              type: 'button',
              x: 300,
              y: 380,
              width: 200,
              height: 50,
              rotation: 0,
              opacity: 1,
              zIndex: 3,
              style: {
                fill: '#e11d48',
                textColor: '#ffffff',
                fontSize: 18,
                fontFamily: 'Outfit',
                borderRadius: 9999,
                padding: 12
              },
              content: { text: 'Open Letter 💖' },
              animation: { type: 'bounce', duration: 1000, delay: 1000, easing: 'ease-out' },
              interactions: [
                {
                  event: 'click',
                  actions: [{ type: 'navigate', pageId: 'rom-p2' }]
                }
              ]
            }
          ]
        },
        {
          id: 'rom-p2',
          name: 'The Confession 🥺',
          width: 800,
          height: 600,
          settings: {
            background: { type: 'color', color: '#fff1f2' }
          },
          elements: [
            {
              id: 'rom-h2',
              type: 'heading',
              x: 100,
              y: 100,
              width: 600,
              height: 60,
              rotation: 0,
              opacity: 1,
              zIndex: 1,
              style: {
                fontSize: 32,
                fontFamily: 'Playfair Display',
                fill: '#be123c',
                align: 'center',
                fontWeight: 'bold'
              },
              content: { text: 'Will You Be My Partner? 🥺' },
              animation: { type: 'fadeIn', duration: 1000, delay: 200, easing: 'ease-out' }
            },
            {
              id: 'rom-t2',
              type: 'text',
              x: 150,
              y: 180,
              width: 500,
              height: 120,
              rotation: 0,
              opacity: 1,
              zIndex: 2,
              style: {
                fontSize: 18,
                fontFamily: 'Outfit',
                fill: '#4c0519',
                align: 'center'
              },
              content: { text: 'Every second spent with you feels like a dream. I want to build a beautiful story together. Will you give us a chance?' },
              animation: { type: 'fadeIn', duration: 1200, delay: 500, easing: 'ease-out' }
            },
            {
              id: 'rom-btn-yes',
              type: 'button',
              x: 220,
              y: 350,
              width: 160,
              height: 50,
              rotation: 0,
              opacity: 1,
              zIndex: 3,
              style: {
                fill: '#10b981',
                textColor: '#ffffff',
                fontSize: 18,
                fontFamily: 'Outfit',
                borderRadius: 12,
                padding: 12
              },
              content: { text: 'Yes, I will! 💖' },
              interactions: [
                {
                  event: 'click',
                  actions: [
                    { type: 'show', targetId: 'rom-happy-msg' },
                    { type: 'animate', targetId: 'rom-happy-msg', animation: 'zoomIn' },
                    { type: 'hide', targetId: 'rom-btn-no' }
                  ]
                }
              ]
            },
            {
              id: 'rom-btn-no',
              type: 'button',
              x: 420,
              y: 350,
              width: 160,
              height: 50,
              rotation: 0,
              opacity: 1,
              zIndex: 4,
              style: {
                fill: '#94a3b8',
                textColor: '#ffffff',
                fontSize: 18,
                fontFamily: 'Outfit',
                borderRadius: 12,
                padding: 12
              },
              content: { text: 'No, sorry 💔' },
              interactions: [
                {
                  event: 'click',
                  actions: [
                    { type: 'animate', targetId: 'rom-btn-no', animation: 'shake' },
                    { type: 'show', targetId: 'rom-sad-msg' }
                  ]
                }
              ]
            },
            {
              id: 'rom-happy-msg',
              type: 'text',
              x: 150,
              y: 450,
              width: 500,
              height: 100,
              rotation: 0,
              opacity: 0,
              zIndex: 5,
              visible: false,
              style: {
                fontSize: 24,
                fontFamily: 'Playfair Display',
                fill: '#059669',
                align: 'center',
                fontWeight: 'bold'
              },
              content: { text: 'YAY! You just made my day! ❤️✨\n(Confetti pops!)' }
            },
            {
              id: 'rom-sad-msg',
              type: 'text',
              x: 150,
              y: 450,
              width: 500,
              height: 80,
              rotation: 0,
              opacity: 0,
              zIndex: 6,
              visible: false,
              style: {
                fontSize: 16,
                fontFamily: 'Outfit',
                fill: '#475569',
                align: 'center'
              },
              content: { text: 'Please reconsider... 🥺 Try clicking Yes!' }
            }
          ]
        }
      ],
      settings: {
        responsiveMode: 'desktop',
        breakpoints: { mobile: 375, tablet: 768, desktop: 1280 }
      }
    }
  },
  {
    id: 'cute-confession',
    name: 'Cute Confession',
    description: 'A playful confession template featuring floating graphics and cute messages.',
    category: 'Love',
    thumbnail: '🧸',
    project: {
      id: 'cute-confession-project',
      name: 'For Cutie 🧸',
      pages: [
        {
          id: 'cute-p1',
          name: 'The Reveal 💛',
          width: 800,
          height: 600,
          settings: {
            background: { type: 'color', color: '#fefcf0' }
          },
          elements: [
            {
              id: 'cute-h1',
              type: 'heading',
              x: 100,
              y: 150,
              width: 600,
              height: 80,
              rotation: 0,
              opacity: 1,
              zIndex: 1,
              style: {
                fontSize: 36,
                fontFamily: 'Pacifico',
                fill: '#d97706',
                align: 'center'
              },
              content: { text: 'You are cute! 🧸' },
              animation: { type: 'float', duration: 2000, delay: 0, easing: 'ease-in-out' }
            },
            {
              id: 'cute-t1',
              type: 'text',
              x: 150,
              y: 260,
              width: 500,
              height: 100,
              rotation: 0,
              opacity: 1,
              zIndex: 2,
              style: {
                fontSize: 18,
                fontFamily: 'Outfit',
                fill: '#b45309',
                align: 'center'
              },
              content: { text: 'I made this page just to tell you how awesome you are. Click the button below to see a secret message!' }
            },
            {
              id: 'cute-btn1',
              type: 'button',
              x: 320,
              y: 380,
              width: 160,
              height: 50,
              rotation: 0,
              opacity: 1,
              zIndex: 3,
              style: {
                fill: '#d97706',
                textColor: '#ffffff',
                fontSize: 16,
                fontFamily: 'Outfit',
                borderRadius: 16,
                padding: 12
              },
              content: { text: 'Show Secret 🤫' },
              interactions: [
                {
                  event: 'click',
                  actions: [
                    { type: 'show', targetId: 'cute-secret' },
                    { type: 'animate', targetId: 'cute-secret', animation: 'zoomIn' }
                  ]
                }
              ]
            },
            {
              id: 'cute-secret',
              type: 'text',
              x: 150,
              y: 470,
              width: 500,
              height: 80,
              rotation: 0,
              opacity: 0,
              zIndex: 4,
              visible: false,
              style: {
                fontSize: 22,
                fontFamily: 'Pacifico',
                fill: '#b45309',
                align: 'center'
              },
              content: { text: 'I really, really like you! Hahaha 🙈💖' }
            }
          ]
        }
      ],
      settings: {
        responsiveMode: 'desktop',
        breakpoints: { mobile: 375, tablet: 768, desktop: 1280 }
      }
    }
  },
  {
    id: 'birthday-wishes',
    name: 'Birthday Page',
    description: 'Wish a happy birthday with customized wish cards, bouncy animation, and confetti.',
    category: 'Birthday',
    thumbnail: '🎂',
    project: {
      id: 'birthday-project',
      name: 'Happy Birthday! 🎉',
      pages: [
        {
          id: 'bday-p1',
          name: 'Celebration 🎂',
          width: 800,
          height: 600,
          settings: {
            background: { type: 'color', color: '#f8fafc' }
          },
          elements: [
            {
              id: 'bday-h1',
              type: 'heading',
              x: 100,
              y: 120,
              width: 600,
              height: 70,
              rotation: 0,
              opacity: 1,
              zIndex: 1,
              style: {
                fontSize: 42,
                fontFamily: 'Outfit',
                fill: '#8b5cf6',
                align: 'center',
                fontWeight: 'bold'
              },
              content: { text: 'HAPPY BIRTHDAY! 🎂✨' },
              animation: { type: 'bounce', duration: 1000, delay: 200, easing: 'ease-out' }
            },
            {
              id: 'bday-t1',
              type: 'text',
              x: 150,
              y: 220,
              width: 500,
              height: 80,
              rotation: 0,
              opacity: 1,
              zIndex: 2,
              style: {
                fontSize: 18,
                fontFamily: 'Outfit',
                fill: '#4c1d95',
                align: 'center'
              },
              content: { text: 'Wishing you a year filled with love, laughter, and endless adventure. Press the button below to release the wishes!' }
            },
            {
              id: 'bday-btn',
              type: 'button',
              x: 300,
              y: 330,
              width: 200,
              height: 50,
              rotation: 0,
              opacity: 1,
              zIndex: 3,
              style: {
                fill: '#8b5cf6',
                textColor: '#ffffff',
                fontSize: 16,
                fontFamily: 'Outfit',
                borderRadius: 12,
                padding: 12
              },
              content: { text: 'Blow Candles & Wish 🕯️' },
              interactions: [
                {
                  event: 'click',
                  actions: [
                    { type: 'show', targetId: 'bday-surprise' },
                    { type: 'animate', targetId: 'bday-surprise', animation: 'zoomIn' }
                  ]
                }
              ]
            },
            {
              id: 'bday-surprise',
              type: 'text',
              x: 150,
              y: 440,
              width: 500,
              height: 100,
              rotation: 0,
              opacity: 0,
              zIndex: 4,
              visible: false,
              style: {
                fontSize: 24,
                fontFamily: 'Playfair Display',
                fill: '#6d28d9',
                align: 'center',
                fontWeight: 'bold'
              },
              content: { text: '🎉 May all your dreams come true! 🎉\nEnjoy your special day!' }
            }
          ]
        }
      ],
      settings: {
        responsiveMode: 'desktop',
        breakpoints: { mobile: 375, tablet: 768, desktop: 1280 }
      }
    }
  },
  {
    id: 'apology-card',
    name: 'Apology Page',
    description: 'A soft, touching template to say sorry and ask for forgiveness interactively.',
    category: 'Apology',
    thumbnail: '🥺',
    project: {
      id: 'apology-project',
      name: 'Saying Sorry 🥺',
      pages: [
        {
          id: 'ap-p1',
          name: 'I am Sorry 😔',
          width: 800,
          height: 600,
          settings: {
            background: { type: 'color', color: '#f1f5f9' }
          },
          elements: [
            {
              id: 'ap-h1',
              type: 'heading',
              x: 100,
              y: 120,
              width: 600,
              height: 70,
              rotation: 0,
              opacity: 1,
              zIndex: 1,
              style: {
                fontSize: 36,
                fontFamily: 'Playfair Display',
                fill: '#475569',
                align: 'center',
                fontWeight: 'bold'
              },
              content: { text: 'I am so sorry... 🥺' },
              animation: { type: 'fadeIn', duration: 1200, delay: 200, easing: 'ease-out' }
            },
            {
              id: 'ap-t1',
              type: 'text',
              x: 150,
              y: 210,
              width: 500,
              height: 140,
              rotation: 0,
              opacity: 1,
              zIndex: 2,
              style: {
                fontSize: 16,
                fontFamily: 'Outfit',
                fill: '#334155',
                align: 'center'
              },
              content: { text: 'I made a mistake and I feel terrible about it. I value our connection more than anything else. Can we talk and make things right? Please accept my apology.' }
            },
            {
              id: 'ap-btn-accept',
              type: 'button',
              x: 300,
              y: 380,
              width: 200,
              height: 50,
              rotation: 0,
              opacity: 1,
              zIndex: 3,
              style: {
                fill: '#475569',
                textColor: '#ffffff',
                fontSize: 16,
                fontFamily: 'Outfit',
                borderRadius: 8,
                padding: 12
              },
              content: { text: 'I Forgive You 🤝' },
              interactions: [
                {
                  event: 'click',
                  actions: [
                    { type: 'show', targetId: 'ap-success-msg' },
                    { type: 'animate', targetId: 'ap-success-msg', animation: 'zoomIn' }
                  ]
                }
              ]
            },
            {
              id: 'ap-success-msg',
              type: 'text',
              x: 150,
              y: 470,
              width: 500,
              height: 80,
              rotation: 0,
              opacity: 0,
              zIndex: 4,
              visible: false,
              style: {
                fontSize: 20,
                fontFamily: 'Playfair Display',
                fill: '#0f766e',
                align: 'center',
                fontWeight: 'bold'
              },
              content: { text: 'Thank you! You have the kindest soul. Let\'s catch up soon! 💖' }
            }
          ]
        }
      ],
      settings: {
        responsiveMode: 'desktop',
        breakpoints: { mobile: 375, tablet: 768, desktop: 1280 }
      }
    }
  },
  {
    id: 'friendship-page',
    name: 'Friendship Page',
    description: 'Celebrate friendship with nostalgic text layouts and card templates.',
    category: 'Friendship',
    thumbnail: '🌟',
    project: {
      id: 'friendship-project',
      name: 'To Bestie 🌟',
      pages: [
        {
          id: 'friend-p1',
          name: 'The Best Friend 🌟',
          width: 800,
          height: 600,
          settings: {
            background: { type: 'color', color: '#f0fdf4' }
          },
          elements: [
            {
              id: 'friend-h1',
              type: 'heading',
              x: 100,
              y: 140,
              width: 600,
              height: 70,
              rotation: 0,
              opacity: 1,
              zIndex: 1,
              style: {
                fontSize: 34,
                fontFamily: 'Pacifico',
                fill: '#15803d',
                align: 'center'
              },
              content: { text: 'To My Partner in Crime! 🌟' },
              animation: { type: 'float', duration: 2200, delay: 0, easing: 'ease-in-out' }
            },
            {
              id: 'friend-t1',
              type: 'text',
              x: 150,
              y: 240,
              width: 500,
              height: 100,
              rotation: 0,
              opacity: 1,
              zIndex: 2,
              style: {
                fontSize: 16,
                fontFamily: 'Outfit',
                fill: '#166534',
                align: 'center'
              },
              content: { text: 'Life is better with friends, but it\'s the absolute best with you. Thank you for always listening, laughing at my terrible jokes, and staying by my side.' }
            },
            {
              id: 'friend-btn',
              type: 'button',
              x: 300,
              y: 370,
              width: 200,
              height: 50,
              rotation: 0,
              opacity: 1,
              zIndex: 3,
              style: {
                fill: '#16a34a',
                textColor: '#ffffff',
                fontSize: 16,
                fontFamily: 'Outfit',
                borderRadius: 9999,
                padding: 12
              },
              content: { text: 'Send virtual hug! 🤗' },
              interactions: [
                {
                  event: 'click',
                  actions: [
                    { type: 'show', targetId: 'friend-hug' },
                    { type: 'animate', targetId: 'friend-hug', animation: 'zoomIn' }
                  ]
                }
              ]
            },
            {
              id: 'friend-hug',
              type: 'text',
              x: 150,
              y: 470,
              width: 500,
              height: 80,
              rotation: 0,
              opacity: 0,
              zIndex: 4,
              visible: false,
              style: {
                fontSize: 22,
                fontFamily: 'Outfit',
                fill: '#15803d',
                align: 'center',
                fontWeight: 'bold'
              },
              content: { text: '✨ *SQUEEZE* Hug received! You are the best! ✨' }
            }
          ]
        }
      ],
      settings: {
        responsiveMode: 'desktop',
        breakpoints: { mobile: 375, tablet: 768, desktop: 1280 }
      }
    }
  },
  {
    id: 'simple-personal',
    name: 'Personal Page',
    description: 'A modern, clean personal landing page to showcase social links and a short bio.',
    category: 'Personal',
    thumbnail: '👤',
    project: {
      id: 'personal-project',
      name: 'Hello, World! 👤',
      pages: [
        {
          id: 'pers-p1',
          name: 'Home Profile 👤',
          width: 800,
          height: 600,
          settings: {
            background: { type: 'color', color: '#0f172a' }
          },
          elements: [
            {
              id: 'pers-h1',
              type: 'heading',
              x: 100,
              y: 120,
              width: 600,
              height: 70,
              rotation: 0,
              opacity: 1,
              zIndex: 1,
              style: {
                fontSize: 36,
                fontFamily: 'Outfit',
                fill: '#f8fafc',
                align: 'center',
                fontWeight: 'bold'
              },
              content: { text: 'Alex Johnson' },
              animation: { type: 'fadeIn', duration: 1000, delay: 200, easing: 'ease-out' }
            },
            {
              id: 'pers-t1',
              type: 'text',
              x: 150,
              y: 200,
              width: 500,
              height: 80,
              rotation: 0,
              opacity: 1,
              zIndex: 2,
              style: {
                fontSize: 16,
                fontFamily: 'Outfit',
                fill: '#94a3b8',
                align: 'center'
              },
              content: { text: 'Creative Visual Designer & Web Developer. Building interactive, lightweight digital experiences.' }
            },
            {
              id: 'pers-btn-web',
              type: 'button',
              x: 275,
              y: 300,
              width: 250,
              height: 48,
              rotation: 0,
              opacity: 1,
              zIndex: 3,
              style: {
                fill: '#3b82f6',
                textColor: '#ffffff',
                fontSize: 16,
                fontFamily: 'Outfit',
                borderRadius: 8,
                padding: 12
              },
              content: { text: '🌐 Visit My Website' },
              interactions: [
                {
                  event: 'click',
                  actions: [{ type: 'openUrl', url: 'https://example.com' }]
                }
              ]
            },
            {
              id: 'pers-btn-github',
              type: 'button',
              x: 275,
              y: 370,
              width: 250,
              height: 48,
              rotation: 0,
              opacity: 1,
              zIndex: 4,
              style: {
                fill: '#1e293b',
                textColor: '#ffffff',
                fontSize: 16,
                fontFamily: 'Outfit',
                borderRadius: 8,
                padding: 12
              },
              content: { text: '💻 View GitHub' },
              interactions: [
                {
                  event: 'click',
                  actions: [{ type: 'openUrl', url: 'https://github.com' }]
                }
              ]
            },
            {
              id: 'pers-btn-contact',
              type: 'button',
              x: 275,
              y: 440,
              width: 250,
              height: 48,
              rotation: 0,
              opacity: 1,
              zIndex: 5,
              style: {
                fill: '#f43f5e',
                textColor: '#ffffff',
                fontSize: 16,
                fontFamily: 'Outfit',
                borderRadius: 8,
                padding: 12
              },
              content: { text: '✉️ Send Apology/Letter' },
              interactions: [
                {
                  event: 'click',
                  actions: [{ type: 'openUrl', url: 'mailto:alex@example.com' }]
                }
              ]
            }
          ]
        }
      ],
      settings: {
        responsiveMode: 'desktop',
        breakpoints: { mobile: 375, tablet: 768, desktop: 1280 }
      }
    }
  }
];
