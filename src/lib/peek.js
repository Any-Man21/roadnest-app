/* The car someone just tapped. Its page can show the photo and name straight
   away, while the rest is still loading. */
let car = null;
let at = 0;

export const setPeek = (c) => {
  car = c;
  at = Date.now();
};
export const clearPeek = () => {
  car = null;
};
export const getPeek = () => (car && Date.now() - at < 8000 ? car : null);
