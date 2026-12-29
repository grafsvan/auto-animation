# auto-animation

დახატული მოკლე ფილმები კოდით, 50 სტილში. მათ შორისაა ოქროს ფილიგრანი, მინანქარი, ლურჯი სუფრა, ხალიჩა, ვიტრაჟი, კომიქსი და თანავარსკვლავედი. საკუთარი სტილისა და ნახატის დამატებაც შეიძლება.

Short drawn films made in code, in 50 styles, among them gold filigree, enamel, the Georgian blue tablecloth, kilim, stained glass, comic and constellation. You can add your own styles and drawings.

## დაყენება / Install

Node.js 22+, ffmpeg, Chrome / Edge / Chromium. npm პაკეტები არ სჭირდება. / No npm packages.

```
git clone https://github.com/grafsvan/auto-animation ~/.claude/skills/auto-animation
```

Windows PowerShell: `git clone https://github.com/grafsvan/auto-animation "$HOME\.claude\skills\auto-animation"`

მერე Claude Code-ში უბრალოდ დაწერე, რა გინდა. / Then just say what you want in Claude Code.

## გამოყენება ხელით / Use by hand

![styles](examples/styles.jpg)

```
node scripts/film.mjs --styles styles.png
node scripts/film.mjs examples/ring-story.json --out film.mp4
```


## ბრენდი / Brand

`brands/charcho` ჩარჩოს ფერებია, ლოგოს გარეშე. შენი ბრენდისთვის დააკოპირე `brands/neutral`, შეცვალე `brand.json` და მიუთითე `"brand": "ბილიკი/საქაღალდემდე"`.

`brands/charcho` holds the colours of Charcho, without the logo. For your own brand copy `brands/neutral`, edit `brand.json`, and set `"brand": "path/to/folder"`. A private brand with a logo can live in `~/.claude/video-brands/NAME/`; it is found by name and stays out of the repository.

## საზღვრები / Limits

- 50 სტილი და 31 მარტივი ნახატი; რთული პერსონაჟი ან 3D არ არის. / 50 styles and 31 simple drawings; no complex characters, no 3D.
- სრული ზომის რენდერი ნელია. / Full-size rendering is slow.
- შემოწმებულია მხოლოდ Windows-ზე. / Tested on Windows only; macOS and Linux are untested.

## წარმოშობა და ლიცენზია / Origin and licence

The idea of a library of film styles made in code is known from [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) (99 styles). The engine, styles and drawings here are new and separate.

MIT, see `LICENSE`. The name Charcho is not included in the licence. The font FiraGO is under the SIL Open Font License.
