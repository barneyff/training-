# Setup guide for Claude

The person has asked you to set up or update their training widget from this template. Everything you make is private to them. If you have a skill for making iPhone widgets, load it first and follow its checks and publishing steps. If you have none, say that this account or chat can't make widgets yet, and stop.

Files: `template/widget.js`, `template/widget.json`, `template/data.json`, `CHANGELOG.md`.

`widget.js` has two parts, divided by the line that starts `// ===== SHARED: version`:

- **PERSONAL**, above it: the person's plan and choices.
- **SHARED**, from that line down: the same for everyone. Don't edit it for one person.

## New setup

### 1. Ask, a few questions at a time

1. **Target:** which race or goal, and the date?
2. **Now:** how far do they run in a normal week, and what was their longest recent run? Any injury or health reason to be careful?
3. **Days:** which days can they train, and which day suits the long run? Do they want weights sessions?
4. **Paces:** do they know their easy and hard paces? If not, keep the wording by effort.
5. **Training sheet:** a Claude Sheet (they tell you about changes), a Google Sheet, or none? Offer to make a Claude Sheet of the plan.
6. **Calendar:** do they want suggested run times from Google Calendar? It's optional.
7. **Quotes:** who would they like quotes from? One person, several, or none.
8. **Colours:** keep the dusk blue and peach, or something else?

### 2. Draft the plan and get a yes

Start near their current weekly distance. Build up gradually, with an easier week about every fourth, and ease off before the race. If the date is too close for the goal, say so and offer something realistic. If they mention an injury, chest pain, pregnancy or a health condition, suggest that they check with a professional before you go on. Show the plan week by week, and wait for their yes.

### 3. Fill in PERSONAL

- `FIRST`: the Monday of week 1. `RACE`: race day. `EVENTS`: races and tests, in date order, names up to 18 characters.
- `WEEKS`: one line a week of `[day, km, title]`. Distances are in km only in this version. At most 6 sessions a week, one run and one weights session a day. The last week holds the race.
- Titles have up to 18 characters. These words choose the effort guide: `Race`, `parkrun`, `uphill`, `hard`, `tempo`, `Hilly`, `Trail`, `strides`, `long`. A race starts with `Race: `. Weights are `Weights: legs` or `Weights: upper`, with 0 km.
- `PACE`: up to 28 characters each.
- `LEGS`, `UPPER`: up to 6 exercises each, as `["Squat", "3x8"]`. Leave the kg to them.
- `QUOTES`: see below. `[]` for none.
- `PLAN`, `CHAT`: their own links, or `""`, which hides the button.
- `CALENDAR`: `true` only if step 4 is set up.
- `COLORS`: dark enough for white text, in light and dark mode.

Quotes: use only words that the person really said. Look up each one, prefer an interview, talk or book over a quote site, and leave out any that you can't source. `long` has up to 28 characters, `short` up to 14 or `""`, `by` up to 9 (a surname). No song lyrics or poems. Don't make up or reword a quote to fit.

In `widget.json`, put their own request in `prompt`. In `data.json`, set `at` to the time now, in UTC.

### 4. Calendar, only if they said yes

Say what you'll read and how often, and get a yes. Set `CALENDAR` to `true`, and use the widget skill's steps for a scheduled task (a `routine` row in `updates`, in place of the `chat` row) that runs once a night. The task:

- reads the next 14 days of the calendars that the person named, and never changes an event
- writes `events`, one item for each timed event: `kind`, `start`, `end`, in local time as `YYYY-MM-DDTHH:MM`, and `until`, the date 14 days ahead
- uses `busy` for most events, `free` for a slot that the person says is good for a run (such as a child's practice), and `away` for a long shift that rules out a weekend run
- skips all-day, cancelled and declined events
- never writes a title, name or place
- copies `changes` from the present `data.json` unchanged
- saves nothing if a calendar can't be read

### 5. Google Sheet, only if they chose it

The same nightly task can read their plan from the Google Sheet and write what differs from `WEEKS` into `changes`. A Claude Sheet can't be read this way: for that, the person tells you about a change, and you update the sheet and `changes` in the same chat.

### 6. Check, make, tell

Run the widget skill's checks and look at every size. Make the widget as the person's own private artifact. Then tell them how to add it, and that "move Sunday's run to Saturday" is enough to change the plan.

## Change one session

Edit only `changes` in `data.json`, and leave the code alone. Without a calendar task, set `at` to the time now. Each item, at most 20:

`{"week": "2027-01-04", "slot": "sun", "date": "2027-01-09", "km": 5, "title": "Easy long run", "skip": false}`

- `week`: the Monday of that week.
- `slot`: the day the session was first planned, `mon` to `sun`, with `g` before it for weights (`gfri`).
- `date`: the new day, in the same week. `skip`: `true` drops the session.

With a calendar task, keep `at` as it is, since it says how old the calendar times are. Remove items for past weeks.

## Update to a new version

1. Find the person's widget, and read its live files. Compare its `SHARED: version` line with the template's. If they match, say so and stop.
2. Tell them what is new and what resets, from `CHANGELOG.md`, and wait for their yes.
3. Keep their PERSONAL part exactly as it is. Replace everything from the SHARED line down with the template's. If a new version needs a new PERSONAL value, ask for it.
4. Keep their `data.json`, and their `updates` and `prompt` in `widget.json`.
5. If their SHARED part was changed by hand, show them what would be lost before you replace it.
6. Run the checks, look at every size, and save it as a new version of the same artifact. Don't make a second widget.
7. Leave their scheduled task alone unless the changelog says that it must change.
