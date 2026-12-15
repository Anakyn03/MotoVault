/* Sample demo content for Community and Admin. Clearly labelled as sample in the UI. */

export const initialPosts = [
  { id: 1, cat: 'Ride Story', title: 'Leh-Ladakh on a Himalayan 450', body: 'Just wrapped up 9 days across Khardung La and Pangong. AMA!', author: 'Arjun V.', time: '2h ago', likes: 134, status: 'published' },
  { id: 2, cat: 'Travel Blog', title: 'Coastal Karnataka in monsoon', body: 'Route notes, homestays, and fuel stop guide for the Gokarna stretch.', author: 'Meera S.', time: '5h ago', likes: 89, status: 'published' },
  { id: 3, cat: 'Bike Build', title: 'Cafe racer build — Yamaha RX100', body: 'Six month restoration project, finally on the road.', author: 'Kabir R.', time: '1d ago', likes: 212, status: 'published' },
  { id: 4, cat: 'Question', title: 'Best tyres for wet Mumbai roads?', body: 'Switching from stock, looking for owner recommendations.', author: 'Neha T.', time: '1d ago', likes: 47, status: 'published' },
  { id: 5, cat: 'Event', title: 'Group ride: Delhi to Spiti — Aug 15', body: 'Open to 20 riders, intermediate off-road experience needed.', author: 'Riders Collective', time: '2d ago', likes: 301, status: 'published' },
  { id: 6, cat: 'Ride Story', title: 'First solo tour — Pune to Goa', body: 'Nervous but did it. Sharing what I wish I knew before leaving.', author: 'Farhan A.', time: '3d ago', likes: 156, status: 'published' },
  { id: 7, cat: 'Question', title: 'Anyone selling a used exhaust for MT-15?', body: 'Looking for a slip-on, Delhi NCR preferred.', author: 'unknown_user22', time: '4h ago', likes: 2, status: 'flagged' },
];

export const initialUsers = [
  { id: 1, name: 'Rohan Sharma', email: 'rohan.s@mail.com', role: 'Admin', joined: 'Mar 2022', status: 'active' },
  { id: 2, name: 'Arjun V.', email: 'arjun.v@mail.com', role: 'Rider', joined: 'Jun 2023', status: 'active' },
  { id: 3, name: 'Meera S.', email: 'meera.s@mail.com', role: 'Rider', joined: 'Jan 2024', status: 'active' },
  { id: 4, name: 'unknown_user22', email: 'uu22@mail.com', role: 'Rider', joined: 'Jul 2026', status: 'flagged' },
  { id: 5, name: 'Kabir R.', email: 'kabir.r@mail.com', role: 'Moderator', joined: 'Sep 2022', status: 'active' },
];

export const initialReviews = [
  { id: 1, bike: 'Royal Enfield Classic 350', author: 'Aditya M.', rating: 5, status: 'published' },
  { id: 2, bike: 'KTM 390 Adventure', author: 'Priya K.', rating: 4, status: 'published' },
  { id: 3, bike: 'Harley-Davidson X440', author: 'anon_rider9', rating: 1, status: 'pending' },
];

export const initialServiceCenters = [
  { id: 1, name: 'RE Service Hub', city: 'New Delhi', services: 'Oil, brakes, diagnostics', partnered: true },
  { id: 2, name: 'KTM PowerHouse', city: 'Gurugram', services: 'Full service, ECU tuning', partnered: true },
  { id: 3, name: 'Metro Multi-brand Garage', city: 'Mumbai', services: 'Tyres, general repair', partnered: false },
  { id: 4, name: 'Himalayan Motorworks', city: 'Manali', services: 'Adventure bike specialist', partnered: true },
];

export const COMMUNITY_CATEGORIES = ['All', 'Ride Story', 'Travel Blog', 'Bike Build', 'Question', 'Event'];
