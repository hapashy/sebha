# sebha

Arabic dhikr app: the morning and evening adhkar, and the counter. It opens on the three sections; «تسبيح» is the counter, where every tap plays that dhikr in the owner's own recorded voice and counts. A speaker button in the top bar mutes or restores the sound, and the choice is remembered. Opens in any phone browser and works offline.

## The sections

The app opens on أذكار الصباح, أذكار المساء and تسبيح. A section is read item by item: the item's words, its own count on the counter, the strand for that item, and the source line under the text. One tap counts; reaching the item's count moves to the next item and starts it at zero. «السابق» and «التالي» skip without counting. The last item leaves the section finished, and the screen offers to start it over. A section item has no recording and counts silently; only the counter speaks.

The words are not written in `app.js`. `adhkar/morning.json` and `adhkar/evening.json` are the Flutter app's own asset files, copied here as they are, so both builds read the same text, the same counts and the same source lines. Each item's `count` and `source` are rendered from that data. To change the text, change the files in both repos; the app reads them at load and the service worker keeps them for offline.

The seven adhkar in the `DHIKR` array at the top of `app.js` are the built-in set: one entry per dhikr with its id, name, Arabic text, audio file, unit, and source line. A built-in needs its clip in `audio/` (and the file name added to the service worker's cache list). Clips are short mono MP3s, cut and mastered from one recording. A dhikr you add yourself has no clip, and none is ever generated.

## Adding your own dhikr

The picker has an «أذكاري» button that opens the list itself:

- add a dhikr with its own text and its own count;
- edit the count of any dhikr, and the text of the ones you added — a built-in keeps its own words, because the hadith quoted under it belongs to them;
- delete a dhikr you added (with undo);
- drag any row by its handle to reorder the whole list, built-ins included;
- «ترجيع الأصل» puts the seven back in their original order and drops your own, without touching a running count (with undo).

A dhikr's count is the target the strand uses when that dhikr is selected. The 33 / 99 / 100 chips on the main screen set the count of the dhikr you are on.

## What is stored

One record under `sebha.v1`, shared with the Flutter build of this app:

```json
{
  "dhikr": "tasbih",
  "target": 33,
  "counts": { "tasbih": 5 },
  "sessions": { "morning": { "index": 4, "count": 2 } },
  "adhkar": [
    { "id": "tasbih", "text": "سُبْحَانَ اللَّهِ", "count": 33, "custom": false, "audio": "audio/tasbih.mp3" }
  ]
}
```

`dhikr` is the selected dhikr by id, `target` is 33 / 99 / 100 / `"free"`, and `counts` holds the running count by id.

`adhkar` is the ordered list: built-in ids never change, `audio` is the bundled file name for a built-in and `null` for a dhikr you added, and `count` is a positive whole number.

`sessions` is where each adhkar section got to, keyed by the section id: `index` is the item being said and `count` how many times it has been said. An index at the section's length means the section is finished, and it stays finished rather than quietly starting over. A record without `sessions` opens every section at its first item, and a record written before the sections existed keeps everything it had.

A record written before `adhkar` existed migrates to the seven in their original order, on the dhikr and target it was left on. Anything stored that does not hold up is dropped rather than trusted, and deleting the selected dhikr falls back to the first.
