// Five-star reviews read on Google Maps on 23 December 2026.
// `quote` is the reviewer's own words, unchanged. A review appears on the site once its `quote` is filled in.
export type Review = { by: string; when: string; about: string; photo?: string; quote?: string };

// Photos load from Google, so they follow any change the reviewer makes. Without one, the card shows initials.
const photo = (id: string) => `https://lh3.googleusercontent.com/${id}=w112-h112-p`;

const all: Review[] = [
  { by: 'Suprita Biswas', when: '5 years ago', about: 'Dental anxiety', quote: 'I have always been scared of dentists, but I am not anymore.' },
  { by: 'Vikram Annaiah', when: '2 months ago', about: 'Tooth extraction', photo: photo('a-/ALV-UjXf9s_ZWKnlJraH-oQMXmveCdZEYrmB-4iPWrVweOat9JaW1oZ6XA') },
  { by: 'Ravinderpal Singh Mission', when: 'a month ago', about: 'Root canal', photo: photo('a-/ALV-UjUogTTJME6-zKjimtzhH-O5RQUgIVUkjzD7JsfIhHrmf75lo5H5') },
  { by: 'Simi Wagholikar', when: 'a month ago', about: 'Time and hygiene', photo: photo('a-/ALV-UjX5ulIdkaER81M8F4AT0fbggAXg94Wp9L3RtmeUTXGMcbl9uL06') },
  { by: 'Anil Gaikwad', when: '2 months ago', about: 'Care for a parent', photo: photo('a/ACg8ocKRV-GDnoGDjpHwBNNo3UJPBUz6ONYhd7y6WPzIuRQuoeQDVw') },
  { by: 'Sanjivani Wagholikar', when: 'a month ago', about: 'Staff and service', photo: photo('a-/ALV-UjVb-JDZE7rs4OiHLHpnzFNBedMUVntW_3pmPZJLs9GZigUBCk2Hgw') },
];

export const reviews = all.filter((r) => r.quote);
