import { Locale } from '../types';

export interface EmailMessagePart {
  id: string;
  senderName: string;
  senderEmail: string;
  recipients: string;
  timeLabel: string;
  body: Record<Locale, string>;
}

export interface EmailThread {
  id: string;
  subject: Record<Locale, string>;
  senderDisplay: Record<Locale, string>;
  snippet: Record<Locale, string>;
  dateLabel: Record<Locale, string>;
  unread: boolean;
  starred: boolean;
  archived: boolean;
  label?: {
    id: string;
    name: Record<Locale, string>;
  };
  arrowKind?: 'single' | 'double';
  messages: EmailMessagePart[];
}

export const MAIL_ACCOUNT_EMAIL = 'eclair.demo@gmail.com';

export const INITIAL_EMAIL_THREADS: EmailThread[] = [
  {
    id: 'em1',
    subject: {
      es: 'Welcome to your Nexus One',
      en: 'Welcome to your Nexus One',
    },
    senderDisplay: {
      es: 'Google Nexus',
      en: 'Google Nexus',
    },
    snippet: {
      es: 'Your Nexus One runs Android 2.1.',
      en: 'Your Nexus One runs Android 2.1.',
    },
    dateLabel: {
      es: '2:16',
      en: '2:16',
    },
    unread: true,
    starred: false,
    archived: false,
    arrowKind: 'double',
    messages: [
      {
        id: 'em1-m1',
        senderName: 'Google Nexus',
        senderEmail: 'nexus-team@google.example',
        recipients: 'yo',
        timeLabel: '2:16',
        body: {
          es: 'Your Nexus One runs Android 2.1. Speak instead of typing with the microphone on the keyboard, set a live wallpaper, and find thousands of apps in Android Market.',
          en: 'Your Nexus One runs Android 2.1. Speak instead of typing with the microphone on the keyboard, set a live wallpaper, and find thousands of apps in Android Market.',
        },
      },
    ],
  },
  {
    id: 'em2',
    subject: {
      es: 'Hike on Saturday?',
      en: 'Hike on Saturday?',
    },
    senderDisplay: {
      es: 'Alex',
      en: 'Alex',
    },
    snippet: {
      es: 'Perfect. See you at 9.',
      en: 'Perfect. See you at 9.',
    },
    dateLabel: {
      es: '0:16',
      en: '0:16',
    },
    unread: true,
    starred: true,
    archived: false,
    label: {
      id: 'friends',
      name: { es: 'Friends', en: 'Friends' },
    },
    arrowKind: 'single',
    messages: [
      {
        id: 'em2-m1',
        senderName: 'Alex',
        senderEmail: 'alex.m@correo.example',
        recipients: 'yo',
        timeLabel: 'ayer',
        body: {
          es: '¿Te apuntas a la caminata de este sábado por la mañana en la sierra?',
          en: 'Are you up for a morning hike on the ridge this Saturday?',
        },
      },
      {
        id: 'em2-m2',
        senderName: 'yo',
        senderEmail: MAIL_ACCOUNT_EMAIL,
        recipients: 'Alex',
        timeLabel: '23:40',
        body: {
          es: '¡Claro! Llevo agua y la cámara. ¿Quedamos en el inicio del sendero a las 9?',
          en: 'Sure! I will bring water and my camera. Meet at the trailhead at 9?',
        },
      },
      {
        id: 'em2-m3',
        senderName: 'Alex',
        senderEmail: 'alex.m@correo.example',
        recipients: 'yo',
        timeLabel: '0:16',
        body: {
          es: 'Perfecto. Nos vemos allí a las 9:00 con buen tiempo.',
          en: 'Perfect. See you there at 9:00, weather looks great.',
        },
      },
    ],
  },
  {
    id: 'em3',
    subject: {
      es: 'Gmail on your phone',
      en: 'Gmail on your phone',
    },
    senderDisplay: {
      es: 'Gmail Team',
      en: 'Gmail Team',
    },
    snippet: {
      es: 'Messages sync automatically.',
      en: 'Messages sync automatically.',
    },
    dateLabel: {
      es: '23 de dic',
      en: 'Dec 23',
    },
    unread: false,
    starred: false,
    archived: false,
    arrowKind: 'double',
    messages: [
      {
        id: 'em3-m1',
        senderName: 'Gmail Team',
        senderEmail: 'gmail-noreply@google.example',
        recipients: 'yo',
        timeLabel: '23 de dic',
        body: {
          es: 'Tus mensajes y etiquetas se sincronizan automáticamente en tu Nexus One para que respondas al instante desde cualquier lugar.',
          en: 'Your messages and labels sync automatically on your Nexus One so you can reply on the go.',
        },
      },
    ],
  },
  {
    id: 'em4',
    subject: {
      es: 'Sunday lunch',
      en: 'Sunday lunch',
    },
    senderDisplay: {
      es: 'Mom',
      en: 'Mom',
    },
    snippet: {
      es: "Don't forget Sunday at 2.",
      en: "Don't forget Sunday at 2.",
    },
    dateLabel: {
      es: '22 de dic',
      en: 'Dec 22',
    },
    unread: false,
    starred: false,
    archived: false,
    arrowKind: 'double',
    messages: [
      {
        id: 'em4-m1',
        senderName: 'Mom',
        senderEmail: 'mom@correo.example',
        recipients: 'yo',
        timeLabel: '22 de dic',
        body: {
          es: 'No te olvides de la comida familiar del domingo a las 2. Prepararé postre casero.',
          en: "Don't forget family lunch on Sunday at 2. I am making homemade dessert.",
        },
      },
    ],
  },
  {
    id: 'em5',
    subject: {
      es: 'Slides for Monday',
      en: 'Slides for Monday',
    },
    senderDisplay: {
      es: 'Taylor Lee',
      en: 'Taylor Lee',
    },
    snippet: {
      es: 'Here are the updated slides.',
      en: 'Here are the updated slides.',
    },
    dateLabel: {
      es: '21 de dic',
      en: 'Dec 21',
    },
    unread: false,
    starred: false,
    archived: false,
    label: {
      id: 'work',
      name: { es: 'Work', en: 'Work' },
    },
    arrowKind: 'double',
    messages: [
      {
        id: 'em5-m1',
        senderName: 'Taylor Lee',
        senderEmail: 'taylor.lee@work.example',
        recipients: 'yo, equipo',
        timeLabel: '21 de dic',
        body: {
          es: 'Aquí tienes la versión actualizada de las diapositivas para la revisión del lunes por la mañana. Avísame si hace falta ajustar los gráficos.',
          en: 'Here are the updated slides for Monday morning review. Let me know if any charts need adjusting.',
        },
      },
    ],
  },
  {
    id: 'em6',
    subject: {
      es: 'Your Android Market order',
      en: 'Your Android Market order',
    },
    senderDisplay: {
      es: 'Android Market',
      en: 'Android Market',
    },
    snippet: {
      es: 'Thank you for your download.',
      en: 'Thank you for your download.',
    },
    dateLabel: {
      es: '18 de dic',
      en: 'Dec 18',
    },
    unread: false,
    starred: false,
    archived: false,
    arrowKind: 'double',
    messages: [
      {
        id: 'em6-m1',
        senderName: 'Android Market',
        senderEmail: 'market-receipts@android.example',
        recipients: 'yo',
        timeLabel: '18 de dic',
        body: {
          es: 'Gracias por utilizar Android Market en tu Nexus One. Todas tus aplicaciones preinstaladas están al día.',
          en: 'Thank you for using Android Market on your Nexus One. All of your preinstalled apps are up to date.',
        },
      },
    ],
  },
];
