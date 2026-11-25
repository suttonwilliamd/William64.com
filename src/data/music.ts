// Featured music release. Add a listening link only after the exact song page
// for this release is live and checked: Spotify, TikTok sound, Apple Music,
// Pandora and SoundCloud are expected later. Never link generic artist profiles.
export const featuredRelease = {
  artist: "BitFlipper",
  title: "Neon Lantern (Extended Mix)",
  label: "Cat Jams",
  cover: {
    src: "/images/music/neon-lantern-cover-640.webp",
    srcset:
      "/images/music/neon-lantern-cover-320.webp 320w, /images/music/neon-lantern-cover-640.webp 640w",
    alt: "Neon Lantern cover art: a vintage lantern with a glowing pink neon flame, titled Neon Lantern by BitFlipper on Cat Jams.",
  },
  listen: [
    {
      service: "YouTube",
      url: "https://www.youtube.com/watch?v=yhaRUj6ylkk",
    },
  ],
};
