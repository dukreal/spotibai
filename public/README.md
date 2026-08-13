# Adding songs to the player

The app ships in a blank/template state. To populate it:

1. **Drop audio files** into `public/audio/` (e.g. `public/audio/my-song.mp3`).
2. **Drop cover art** into `public/covers/` (e.g. `public/covers/my-song.jpg`).
3. **Add an entry** to `src/data/songs.json`. Each song looks like:

   ```json
   {
     "id": "my-song",
     "title": "My Song",
     "artist": "Some Artist",
     "album": "Some Album",
     "cover": "/covers/my-song.jpg",
     "audio": "/audio/my-song.mp3",
     "duration": 210,
     "lyrics": [
       { "time": 0, "text": "[Instrumental intro]" },
       { "time": 12, "text": "First line of the lyrics" }
     ]
   }
   ```

   - `duration` is in seconds.
   - `lyrics[].time` is the timestamp (seconds) each line highlights at in the Lyrics view.

4. **(Optional) Feature songs on the home shelves** by referencing their `id` in
   `src/data/playlists.json`. Add `items` to any shelf:

   ```json
   { "title": "Made for Parodify", "items": [ { "songId": "my-song", "label": "Daily Mix 1", "subtitle": "..." } ] }
   ```

   When a shelf has resolvable `items`, it renders real cards; otherwise it shows
   placeholder skeleton cards (`placeholders` controls how many).

As soon as `songs.json` has entries, the home page, sidebar Recently Played, and
player bar leave their empty states automatically.
