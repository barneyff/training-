# Training Plan widget

An iPhone widget for your own training plan, built by your own Claude. Version 1.1.

It shows this week's sessions with a tick for each, the km left, the days to race day, what each session should feel like, and a quote from someone you choose. It also works with:

- **Google Sheets:** keep your plan in a Google Sheet, and the widget picks up your changes each night.
- **Strava:** a button on each run opens Strava. Claude widgets can't read Strava data, so you tick off your runs yourself.
- **Google Calendar:** it suggests a time for each run around your events.

## What you need

- An iPhone or iPad on iOS 26.4 or later, with the newest Claude app
- Your own Claude account. If it can't make widgets, Claude will tell you
- Google Drive connected in Claude, only if you want your plan in a Google Sheet
- Google Calendar connected in Claude, only if you want suggested run times
- A Strava account, only if you want the Strava button. You don't need to connect it to Claude

## Set it up

Open a new chat in the Claude app and send this:

> Please set up my training widget by following SETUP.md at https://github.com/barneyff/training-. Ask me the questions first.

If Claude can't open the page, download `SETUP.md` and the `template` folder and attach the files to the chat.

## Change your plan

Tell Claude, for example: "Move Sunday's run to Saturday in my training widget."

If your plan is in a Google Sheet, change the sheet instead. The widget follows the next morning.

## Get a new version

> Please update my training widget to the latest version, following SETUP.md at https://github.com/barneyff/training-.

`CHANGELOG.md` says what is new, and whether anything resets.

## Privacy

Your widget and plan stay in your own Claude account, and your sheet and calendar in your own Google account. Don't put any of them in this repository.

This is a general training tool, not medical or coaching advice. If you're injured, unwell or new to exercise, check with a professional first.
