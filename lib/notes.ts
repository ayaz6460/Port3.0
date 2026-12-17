// Local technical notes for checkouts running without the publishing database.
export const notes = [
  {
    id: -1,
    slug: 'retro-computer',
    title: 'Turning a 3D computer with a mouse',
    summary: 'How the computer on this site turns, blinks and smiles.',
    image: '',
    published: true,
    created_at: '',
    content: `Move your pointer from one side of this page to the other. Watch the left edge of the keyboard. It moves almost twice as far as the left edge of the monitor.

That shift is a useful cue for depth. The keyboard sits closer to the camera, so even a small turn changes its position against the case.

## A camera on a short arc

I built the computer for an earlier version of my portfolio in Blender. The camera looks down at the keys from 18 degrees above the desk. It travels in a short arc around the computer, taking 33 pictures. Each picture captures a different view of the vents, the cable and the glass.

The browser starts with the middle picture and requests nearby views as you move. If you have reduced motion enabled, it stays with that first picture.

## Keeping the face in place

Try clicking the screen. The smile changes into a heart, then a greeting, then a wink. Those expressions are tiny SVG drawings.

For each view, Blender records where three corners of the display land in the picture. The browser uses those points to scale and tilt the drawing so it follows the glass. This lets the eyes blink at any angle without another set of renders.`,
  },
  {
    id: -2,
    slug: 'url-snake',
    title: 'Fitting Snake into the address bar',
    summary: 'A tiny game board made from Braille characters and a URL fragment.',
    image: '',
    published: true,
    created_at: '',
    content: `The tricky part of [URL Snake](/snake) is getting a two-dimensional game board into one line of text. Unicode has a useful set of characters for this. Each Braille pattern holds eight dots in two columns of four.

## Drawing with dots

Think of each character as a tiny screen. A dot is on when the corresponding cell contains part of the snake or a piece of food. A row of twenty characters gives the player forty columns and four rows.

## Updating the address

The board and the score live after the hash in the URL. Each turn usually replaces the current history entry with the new position. That way, pressing Back takes you out of the game without replaying every move.

Browsers can limit how often a page replaces the current entry. The game reads back the hash after drawing. When the browser skips a frame, the game can write the hash directly to keep the board moving.`,
  },
];
