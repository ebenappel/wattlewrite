# Wattle Suite | Feature decisions

Targeted comparison, not a store ranking. Each entry links to the reference examined and describes the suite implementation or gap.

- [Grammarly Android features rewrites tone](https://www.grammarly.com/mobile/android): Tone indicators are local signals, not contextual rewrites.
- [Grammarly editor goals personal dictionary](https://support.grammarly.com/hc/en-us/articles/360003474732-Grammarly-Editor-user-guide): Five writing goals, personal words and optional passive alerts.
- [ProWritingAid reports echoes pacing](https://prowritingaid.com/features/writing-reports): Insights and repetition checks, not a full manuscript report.
- [Hemingway editor passive voice features](https://hemingwayapp.com/help/docs/highlighted-issues): Plain English and passive alerts; no paid rewrite engine.
- [Quillbot paraphraser freeze words](https://help.quillbot.com/hc/en-us/articles/35855113357847-What-is-Freeze-Words-in-Quillbot): Manual edits preserve control; no paraphraser with locked phrases.
- [LanguageTool personal dictionary style](https://languagetool.org/insights/post/personal-dictionary/): Local dictionary additions, not account sync.
- [Google Docs Android word count find replace](https://support.google.com/docs/answer/39003?hl=EN-AU&co=GENIE.Platform=Android): Word count and replace-all with confirmation.
- [Samsung Notes Android organise notes](https://www.samsung.com/us/support/answer/ANS10004548/): Draft groups and pins, not handwriting recognition.
- [Microsoft To Do Android My Day](https://play.google.com/store/apps/details?id=com.microsoft.todos&hl=en-AU): Iris converts draft lines to tasks. No Microsoft sync.
- [Google Gemini Android share text](https://support.google.com/android/answer/14554984?hl=EN&co=GENIE.Platform=Android): Share selected text through Android, without screen monitoring.
- [Android Solid Explorer bookmarks file manager](https://play.google.com/store/apps/details?id=pl.solidexplorer2&hl=en): Compare pasted lines, not two live folder panes.
- [SeriesGuide Android calendar watchlist](https://seriesguide-show-manager.updatestar.com/): A local film picker, not a new release calendar.
- [Letterboxd Android lists reviews](https://play.google.com/store/apps/details/Letterboxd?id=com.letterboxd.letterboxd&hl=en_AU): Local shortlists, not a public review network.
- [TickTick focus timer Android](https://play.google.com/store/apps/details?id=com.ticktick.task&hl=en_US): A 15-minute focus timer, not recurring task automation.

# Android feature comparison and release decisions

This is a targeted review of 14 products. It compares documented features, not store ratings or paid plan value. The selection favours actions that reduce typing, work offline, preserve the existing apps and avoid new subscriptions. It does not establish a complete ranking of the Android market.

## File handling

- **[Files by Google](https://support.google.com/files/answer/9848742?hl=en)**: browsing and sharing. The suite adds a remembered folder, document picker and share sheet; it does not scan or delete files.
- **[Adobe Acrobat](https://helpx.adobe.com/acrobat/mobile/get-started/faqs.html)**: PDF comments and annotations. FileWorks retains its existing PDF tools rather than introducing another incompatible editor.
- **[Xodo](https://play.google.com/store/apps/details?hl=en-GB&id=com.xodo.pdf.reader)**: PDF forms, annotation, conversion and redaction. Existing FileWorks tools and the new Android hand-off address the first three in part. There is no new certified redaction feature.
- **[OneDrive](https://support.microsoft.com/en-au/onedrive/read-files-or-folders-offline-in-onedrive-for-android)**: offline files. Bundled screens and local documents work without loading the website. A saved provider permission is not a mirrored cloud folder.

## Planning and reminders

- **[Google Keep](https://support.google.com/keep/answer/2888240?hl=en&co=GENIE.Platform=Android)**: notes and reminders. Each app gets its own private local pad and daily prompt. Notes do not sync automatically.
- **[Todoist](https://www.todoist.com/help/todoist/features/use-a-todoist-widget-on-your-android-device-632pZA)**: home screen widgets. The new widgets offer one-tap access to tools and a line count without displaying private note contents.
- **[Google Tasks](https://support.google.com/tasks/answer/12132599?hl=en-AU&co=GENIE.Platform=Android)**: repeating tasks. Implemented one daily reminder per app plus Calendar event hand-off, not two-way Google Tasks sync.

## Writing

- **[Grammarly](https://support.grammarly.com/hc/en-us/articles/15606282682637-Grammarly-for-Android-user-guide)**: visible writing suggestions. A local review window shows the original, proposed version and individual rule changes. No system keyboard or accessibility service is required.
- **[Microsoft SwiftKey](https://support.microsoft.com/en-au/swiftkey-keyboard/how-to-use-the-microsoft-swiftkey-keyboard)**: spelling and grammar correction. The suite uses a short common-error dictionary and explicit confirmation rather than rewriting as you type.
- **[LanguageTool](https://languagetool.org/)**: grammar and tone suggestions. The suite adds Australian spelling, repeated-word and agreement checks, long-sentence counting and optional simplification. It does not match a full grammar model, contextual tone engine or plagiarism detector.

## Film and television

- **[JustWatch](https://play.google.com/store/apps/details?id=com.justwatch.justwatch)**: cross-device watchlist. Existing CineVault catalogue tools are retained, with a separate local watch-later pad. This is not a new streaming availability feed.
- **[TV Time](https://play.google.com/store/apps/details?id=app.tvtime.app)**: episode tracking and calendar. Existing tracking is supplemented by an Android calendar event editor and notifications, not an automated episode ingest service.
- **[Trakt](https://play.google.com/store/apps/details?id=tv.trakt.trakt&hl=en_GB)**: watchlists and progress. The Android Find action surfaces the existing catalogue. No unapproved account writes or new scrobbling are performed.
- **[Letterboxd](https://play.google.com/store/apps/details/Letterboxd?id=com.letterboxd.letterboxd&hl=en_AU)**: film diary. Existing CineVault diary and review functions are retained with optional local writing help for supported text fields.

## Boundaries

The applications are hybrid Android builds with native controls and packaged web interfaces, not complete rewrites. They use [Android's storage picker](https://developer.android.com/training/data-storage/shared/documents-files), [standard intents](https://developer.android.com/guide/components/intents-common) and [ntfy streaming and polling](https://docs.ntfy.sh/subscribe/api/). Device-only capabilities require a user grant or an installed handler. No new recurring paid service or separate hosted credentials database was set up.
