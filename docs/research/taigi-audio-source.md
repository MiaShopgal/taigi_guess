# Taiwan Taigi dictionary audio source

## Primary sources

- [MOE audio explanation](https://sutian.moe.edu.tw/zh-hant/piantsip/imtong-suatbing/)
- [MOE dictionary downloads](https://sutian.moe.edu.tw/zh-hant/siongkuantsuguan/#hid2)
- [MOE entry 1](https://sutian.moe.edu.tw/zh-hant/su/1/)
- [MOE audio license statement](https://sutian.moe.edu.tw/zh-hant/piantsip/pankhuan-singbing/)
- [Pinned mirror audio paths](https://github.com/taigikeyboard/kautian-mirror/blob/69fe36a36d08cc0e92152440abe59098c00ac0e6/src/data-paths.js)
- [Pinned mirror audio importer](https://github.com/taigikeyboard/kautian-mirror/blob/69fe36a36d08cc0e92152440abe59098c00ac0e6/scripts/fetch-audio.mjs)
- [Pinned ODS data](https://github.com/taigikeyboard/kautian-mirror/blob/69fe36a36d08cc0e92152440abe59098c00ac0e6/extension/kautian.ods)

## Verified mappings

The MOE ODS `詞目` sheet includes a `羅馬字音檔檔名` column. Its
`<id>(1)` values identify native headword recordings. The pinned mirror's
`audioPath()` uses `audio/<floor(id/1000)>/<id>.mp3`, and its audio import
script renames MOE archive members from `<id>(1).mp3` to `<id>.mp3` without
changing the audio bytes. For example, Sutian source ID `27190` maps to
`https://taigikeyboard.tw/kautian-mirror/audio/27/27190.mp3`; that URL
responded with an MP3. The pinned question bank has 16,746 such recorded
entries out of 17,922 eligible questions. Rows with no ODS audio filename
receive no playback control.

The MOE entry page contains first-party audio controls with their actual
`data-src` URLs. On entry 1, the word recording is
`/media/senn/mp3/imtong/subak/0/1.mp3`, and the first example recording is
`/media/senn/mp3/imtong/leku/45/45549.mp3`. The MOE downloads page also
provides a 528 MB `leku-mp3.zip`; its archive includes ODS-style members such
as `0/1-1-1.mp3`. However, that ODS filename is not itself a working direct
stream URL: the candidate
`/media/senn/mp3/imtong/leku/0/1-1-1.mp3` returned 404. The official entry
page resolves the playable recording, so Sutian questions link there rather
than guessing an MP3 URL.

The 700-word edition receives a Sutian word recording only when its Hanji and
Tâi-lô uniquely match one Sutian entry with recorded audio. Its example link
is stricter: both the word and example sentence must match a recorded Sutian
entry. In the pinned data, 353 of 700 questions have a word recording and 8
have a reliably matched example page. Other questions show no misleading
audio control and identify the missing mapping in the UI.

## Runtime and attribution

Question text remains bundled, but recorded playback and links require an
internet connection. Browser speech synthesis is not used because it cannot
reliably pronounce Tâi-lô. The dictionary copyright statement identifies the
text and audio under CC BY-ND 3.0 Taiwan; the app retains MOE attribution and
links. Example audio is played on the official dictionary page rather than
redistributed in this static site.
