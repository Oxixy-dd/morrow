import type { TarotInspiration, TarotSuit } from '../types/models';

type StyleRow = [name: string, hex: string, title: string, outfit: string];
const major: StyleRow[] = [
  ['Butter yellow', '#F1DB91', 'A fresh beginning', 'A butter-yellow tee, easy jeans, and clean sneakers for a light first step.'],
  ['Garnet', '#9D485A', 'Intentional details', 'A garnet shirt, tailored trousers, and one signature accessory to bring your ideas together.'],
  ['Midnight indigo', '#535680', 'Quiet intuition', 'An indigo blouse, flowing trousers, and a small silver pendant for a reflective mood.'],
  ['Rose blush', '#DDA5AE', 'Soft abundance', 'A blush knit, a comfortable midi skirt, and delicate gold accents.'],
  ['Terracotta', '#BB7865', 'Grounded structure', 'A terracotta overshirt, straight-leg trousers, and sturdy everyday shoes.'],
  ['Warm ivory', '#E7DEC8', 'Familiar and thoughtful', 'An ivory shirt, a favorite cardigan, and loafers that feel like you.'],
  ['Petal pink', '#E5B8C8', 'In harmony', 'A petal-pink top with a coordinating layer and a personal piece of jewelry.'],
  ['Cobalt blue', '#627DB2', 'Ready to move', 'A cobalt jacket, practical trousers, and comfortable shoes for a purposeful day.'],
  ['Amber gold', '#CAA15B', 'Gentle confidence', 'An amber knit, relaxed dark denim, and simple gold earrings.'],
  ['Slate grey', '#88939C', 'Room to reflect', 'A slate cardigan, soft jersey layers, and quiet, comfortable flats.'],
  ['Marigold', '#D9B25C', 'Welcome the shift', 'A marigold scarf over adaptable layers you can add or remove as the day changes.'],
  ['Balanced taupe', '#B1A191', 'Clean balance', 'A taupe blazer, a simple tee, and straight-leg trousers with clean lines.'],
  ['Sea glass', '#A5C5BE', 'A softer perspective', 'A sea-glass sweatshirt, loose trousers, and a lightweight layer with room to breathe.'],
  ['Plum', '#85677F', 'Make space for change', 'A plum shirt with a pared-back outfit and a much-loved accessory you want to keep.'],
  ['Sage mist', '#B4C2AB', 'An easy blend', 'A sage top, cream trousers, and soft layers that work comfortably together.'],
  ['Deep charcoal', '#62616C', 'Choose your comfort', 'A charcoal tee, unrestricted denim, and an outfit that feels good without extra effort.'],
  ['Storm blue', '#7F95AB', 'A steady foundation', 'A storm-blue utility jacket, soft basics, and dependable sneakers.'],
  ['Starlight silver', '#C6CDDB', 'A little possibility', 'A silver-grey knit, pale denim, and one subtle shimmer detail.'],
  ['Moonstone lilac', '#B8ACCF', 'Follow your own rhythm', 'A lilac cardigan, a fluid skirt or loose trousers, and soft textures.'],
  ['Sunflower', '#E8C56D', 'Everyday warmth', 'A sunflower-yellow top, light denim, and a playful accessory that makes you smile.'],
  ['Pearl white', '#EAE7DD', 'A fresh perspective', 'A pearl-white shirt, a clear silhouette, and shoes ready for your next small step.'],
  ['Emerald', '#639B87', 'Feel at home in yourself', 'An emerald layer, balanced separates, and a favorite finishing touch.'],
];

const palettes: Record<TarotSuit, [string, string][]> = {
  Wands: [['Apricot','#E4B293'],['Cinnamon','#B67D62'],['Coral','#D88D80'],['Honey','#D4BA79'],['Paprika','#B86C62'],['Golden peach','#DCB08A'],['Burnt orange','#C58C64'],['Flame rose','#D48B91'],['Clay pink','#C49B95'],['Rust','#AD7868'],['Peach sorbet','#EAC0AB'],['Copper','#B58973'],['Saffron','#D2AC66'],['Bronze','#A58B6C']],
  Cups: [['Seafoam','#B1D5CA'],['Dusty rose','#CBA3B5'],['Aqua mist','#AFD6D5'],['Rain blue','#A3B8CC'],['Mauve','#B69AAD'],['Powder pink','#E4C5D2'],['Periwinkle','#AFB5DC'],['Dusk teal','#85ADAF'],['Lagoon','#79B5B8'],['Sky blue','#B4CFE4'],['Shell pink','#E7C9C1'],['Water lily','#CAB7D7'],['Ocean blue','#7EA5C3'],['Deep teal','#679899']],
  Swords: [['Frost blue','#C6DCE9'],['Dove grey','#BEC2CA'],['Muted berry','#BA8DAB'],['Cloud white','#E5E9EA'],['Steel blue','#91A7BD'],['Misty lavender','#C1BED7'],['Pewter','#A4A9B0'],['Heather grey','#B5AEC2'],['Twilight purple','#9C91BB'],['Ash blue','#AFBFCC'],['Ice mint','#C0D8D2'],['Blue graphite','#7B8D9E'],['Cool silver','#BFCAD3'],['Ink blue','#607B97']],
  Pentacles: [['Fern','#99B995'],['Olive','#ADB183'],['Moss','#95A88E'],['Oat','#D5C8AF'],['Sandstone','#C7B49C'],['Pistachio','#C0CE9E'],['Eucalyptus','#9EBBAE'],['Walnut','#A28D7B'],['Soft gold','#CFBB8A'],['Forest green','#728F7C'],['Matcha','#ADBE92'],['Khaki','#BBB28E'],['Garden green','#8BAF98'],['Cedar','#9B9F7D']],
};
const silhouettes = ['One small start','In easy balance','Made to work together','Comfortable boundaries','A little extra care','Thoughtful layers','Take your time','Everyday practice','Your own space','Something to treasure','A curious detail','Ready for the day','Care in the details','Quietly assured'];
const staples: Record<TarotSuit, string> = {
  Wands: 'easy denim, a light jacket, and sneakers for a little room to move',
  Cups: 'a soft cardigan, flowing trousers, and a small personal accessory',
  Swords: 'a crisp shirt, clean-lined trousers, and comfortable simple shoes',
  Pentacles: 'a textured knit, cotton trousers, and practical everyday shoes',
};

export function inspirationForCard(cardId: string, reversed = false): TarotInspiration {
  const majorIndex = /^major-(\d+)$/.exec(cardId);
  const minor = /^(wands|cups|swords|pentacles)-(\d+)$/.exec(cardId);
  let row: StyleRow | undefined = majorIndex ? major[Number(majorIndex[1])] : undefined;
  if (minor) {
    const suit = (minor[1][0].toUpperCase() + minor[1].slice(1)) as TarotSuit;
    const index = Number(minor[2]) - 1;
    const palette = palettes[suit][index];
    if (palette) row = [palette[0], palette[1], silhouettes[index], `Try a touch of ${palette[0].toLowerCase()} with ${staples[suit]}.`];
  }
  const [colorName, colorHex, outfitTitle, outfitDescription] = row ?? ['Soft lavender', '#BBAAD6', 'Soft & effortless', 'Cream knits, relaxed denim, and a touch of gold.'];
  return {
    colorName, colorHex, outfitTitle,
    colorNote: reversed ? 'Try this shade as a small, comforting accent.' : 'A shade inspired by your card, to wear in your own way.',
    outfitDescription: reversed ? `${outfitDescription} Keep the fit easy and choose the layers that feel most comfortable.` : outfitDescription,
  };
}
