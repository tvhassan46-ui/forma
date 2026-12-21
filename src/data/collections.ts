import type { Collection } from '../types';

export const collections: Collection[] = [
  {
    id: 'quiet-living',
    slug: 'quiet-living',
    name: { en: 'The Quiet Living Collection', fr: 'La collection Quiet Living', ar: 'مجموعة العيش الهادئ' },
    tagline: { en: 'Soft forms for unhurried rooms.', fr: 'Des formes douces pour des pièces sans hâte.', ar: 'أشكال ناعمة لغرف بلا استعجال.' },
    description: {
      en: 'Our founding collection: low seating, warm stone and pale oak, chosen to make a living room feel calm and complete.',
      fr: 'Notre collection fondatrice : assises basses, pierre chaude et chêne clair, pensées pour rendre un salon calme et accompli.',
      ar: 'مجموعتنا الأولى: مقاعد منخفضة وحجر دافئ وبلوط فاتح، اخترناها ليمنح صالة الجلوس هدوءًا واكتمالًا.',
    },
    image: '/images/ambient/hero-living.webp',
  },
  {
    id: 'warm-minimal',
    slug: 'warm-minimal',
    name: { en: 'Warm Minimal', fr: 'Minimal chaleureux', ar: 'البساطة الدافئة' },
    tagline: { en: 'Fewer pieces, richer materials.', fr: 'Moins de pièces, des matières plus riches.', ar: 'قطع أقل ومواد أغنى.' },
    description: {
      en: 'A considered edit of oak, walnut and linen for every room in the home. Designed to sit together without effort.',
      fr: 'Une sélection réfléchie de chêne, de noyer et de lin pour chaque pièce de la maison. Pensée pour s’accorder sans effort.',
      ar: 'اختيار مدروس من البلوط والجوز والكتان لكل غرف المنزل. مصمّم ليتماشى معًا بسهولة.',
    },
    image: '/images/ambient/showroom-room.webp',
  },
  {
    id: 'light-studies',
    slug: 'light-studies',
    name: { en: 'Light Studies', fr: 'Études de lumière', ar: 'دراسات الضوء' },
    tagline: { en: 'Sculpture that glows.', fr: 'Des sculptures qui s’illuminent.', ar: 'منحوتات تنبض بالضوء.' },
    description: {
      en: 'Pendants, lamps and translucent glazes that shape the atmosphere of a room long after sunset.',
      fr: 'Suspensions, lampes et émaux translucides qui façonnent l’atmosphère d’une pièce bien après le coucher du soleil.',
      ar: 'مصابيح معلّقة وأرضية وطلاءات شفافة تصوغ أجواء الغرفة بعد غروب الشمس.',
    },
    image: '/images/ambient/story-materials.webp',
  },
  {
    id: 'small-rituals',
    slug: 'small-rituals',
    name: { en: 'Small Rituals', fr: 'Petits rituels', ar: 'طقوس صغيرة' },
    tagline: { en: 'The details that make a house yours.', fr: 'Les détails qui rendent une maison unique.', ar: 'تفاصيل صغيرة تجعل المنزل يشبهك.' },
    description: {
      en: 'Hand-thrown ceramics, side tables and small objects made slowly by Moroccan artisans.',
      fr: 'Céramiques tournées main, tables d’appoint et petits objets réalisés lentement par des artisans marocains.',
      ar: 'خزفيات مشكّلة يدويًا وطاولات جانبية وأشياء صغيرة يصنعها حرفيون مغاربة على مهل.',
    },
    image: '/images/ambient/story-craft.webp',
  },
];
