# Feature Specification: Daily Wellbeing Metrics Collection

**Feature Branch**: `001-daily-metrics-collection`
**Created**: 2026-04-15
**Status**: Draft
**Input**: User description: "Collect daily metrics and story in native Obsidian. Must be lightweight, like go through a set of questions. Scores are 1-5 (1 is worse, 5 is best). Suggest other categories."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Adaptive Daily Check-In (Priority: P1)

The user opens Obsidian and triggers their daily check-in via command
palette. A lightweight modal walks them through scored questions grouped
by PersOS capacity-loss bucket — one metric at a time, 1-5 scale. The
check-in is **adaptive**: when a metric scores ≤ 2, the system
immediately presents the associated diagnostic signals as yes/no
checkboxes before moving to the next metric. On a good day (all ≥ 3),
only the 21 scored metrics + optional story are asked (~60 seconds).
On a bad day, flagged buckets expand with signal checkboxes (~90
seconds). After submission, a daily note is created in the vault.

**Why this priority**: This is the core data-entry loop. Without
frictionless daily collection of both metrics AND signals, the
diagnostic system has no fuel. The adaptive design keeps the happy
path fast while capturing causal detail when it matters.

**Independent Test**: Trigger the check-in, score all metrics ≥ 3 and
verify a note with only scores is created. Then trigger again, score
Sleep Quality = 1, and verify signal checkboxes for Recovery-bound
appear before the next metric.

**Acceptance Scenarios**:

1. **Given** no check-in exists for today, **When** the user triggers
   the daily check-in command, **Then** a modal opens presenting the
   first metric with a 1-5 scale selector.
2. **Given** the user scores a metric ≥ 3, **When** they advance,
   **Then** the next metric is presented with no signal questions.
3. **Given** the user scores a metric ≤ 2, **When** they advance,
   **Then** the associated diagnostic signals are shown as yes/no
   checkboxes before proceeding to the next metric.
4. **Given** the user wants to change a previous answer, **When** they
   press back, **Then** the previous metric is shown with its score
   pre-filled.
5. **Given** a metric is not relevant today (e.g., Training on a rest
   day), **When** the user presses skip, **Then** that metric is
   stored as missing for that day, excluded from analytics, and the
   next metric is presented.
6. **Given** all metrics are answered or skipped, **When** the user
   reaches the final step, **Then** a free-text "story" field is shown
   with a submit button.
7. **Given** the user submits, **Then** a daily note is created (or
   updated) at a configurable vault path with all scores, any flagged
   signals, and the story in YAML frontmatter + Markdown body format.
8. **Given** a check-in already exists for today, **When** the user
   triggers the command again, **Then** the existing entry is opened
   for editing (scores and signals pre-filled).

---

### User Story 2 - Configurable Metrics and Signals (Priority: P2)

The user opens the plugin settings and sees the default metric
categories grouped by PersOS bucket, each with its associated
diagnostic signals. They can reorder, rename, add, or remove both
metrics and signals. Each metric belongs to a bucket, has a name, a
hint, and the 1-5 scale. Each signal belongs to a metric and has a
name and optional description. Changes take effect on the next
check-in.

**Why this priority**: Different users have different bodies and
lifestyles. The default set covers the PersOS framework, but
personalization drives long-term adoption.

**Independent Test**: Add a custom signal to the Sleep Quality metric
in settings, score Sleep Quality = 2 in a check-in, verify the custom
signal appears in the checkbox list.

**Acceptance Scenarios**:

1. **Given** the user opens plugin settings, **When** they view the
   metrics section, **Then** metrics are displayed grouped by bucket
   with their signals nested underneath.
2. **Given** the user adds a new metric to a bucket, **When** they
   complete a check-in, **Then** the new metric appears in the
   questionnaire under that bucket.
3. **Given** the user adds a signal to a metric, **When** that metric
   scores ≤ 2, **Then** the new signal appears as a checkbox.
4. **Given** the user removes a metric, **Then** historic data in
   existing notes is untouched.
5. **Given** the user changes the signal threshold (default ≤ 2),
   **Then** signals are shown at the new threshold.

---

### User Story 3 - Dashboard View (Priority: P3)

The user opens the PersOS Dashboard from the command palette or sidebar
icon. An Obsidian leaf view renders the current state at a glance:

- Today's scores by bucket (or a "no check-in yet" prompt with a
  button to start one)
- 7-day rolling bucket averages as a compact scorecard
- Active signals this week, sorted by frequency
- Current bottleneck indicator (the lowest-scoring bucket)

The dashboard updates live when a new check-in is submitted. It works
on both desktop and mobile.

**Why this priority**: The dashboard is the user's home screen — the
first thing they look at to understand "how am I doing right now?"
It transforms raw vault data into an actionable snapshot without
requiring the user to read individual daily notes.

**Independent Test**: Complete 3 days of check-ins with known scores,
open the dashboard, verify today's scores, 7-day averages, signal
list, and bottleneck indicator are all correct.

**Acceptance Scenarios**:

1. **Given** the user triggers the "Open Dashboard" command, **Then**
   a leaf view opens showing today's check-in scores grouped by bucket.
2. **Given** no check-in exists for today, **Then** the dashboard shows
   a "No check-in yet" message with a button to start one.
3. **Given** at least 3 daily entries exist in the last 7 days, **Then**
   the dashboard shows 7-day rolling averages per bucket.
4. **Given** signals were flagged this week, **Then** the dashboard
   lists them sorted by frequency (most flagged first).
5. **Given** the user submits a new check-in while the dashboard is
   open, **Then** the dashboard updates automatically to reflect the
   new data.
6. **Given** the dashboard is opened on a mobile device, **Then** the
   layout adapts to the smaller screen without horizontal scrolling.

---

### User Story 4 - Trend View (Priority: P4)

The user opens the PersOS Trend view from the command palette. A leaf
view renders historical data as timelines over a selectable period
(14, 30, or 90 days):

- Per-metric score timelines (rendered as text-based sparklines or
  simple bar sequences using HTML/CSS — no external charting libraries)
- Per-bucket average timelines
- Overall Wellbeing trend line
- Periods of sustained low scores (3+ consecutive days ≤ 2) are
  visually highlighted

The user can tap/click a specific day to see that day's full check-in
details inline.

**Why this priority**: Trends reveal whether things are getting better,
worse, or staying flat. This is the "am I improving?" view and the
first layer of pattern recognition.

**Independent Test**: Create 14 daily notes with a known downward
trend in Sleep Quality, open Trend view at 14-day range, verify the
sleep line shows the decline and the sustained-low period is marked.

**Acceptance Scenarios**:

1. **Given** the user opens the Trend view, **Then** a leaf view shows
   per-bucket average timelines for the default period (30 days).
2. **Given** the user selects a different period (14 or 90 days),
   **Then** the timelines update to reflect that range.
3. **Given** a metric scored ≤ 2 for 3+ consecutive days, **Then** that
   period is visually highlighted on the timeline.
4. **Given** the user taps a specific day on a timeline, **Then** that
   day's full check-in details are shown inline.
5. **Given** fewer than 3 data points exist for the selected period,
   **Then** the view shows a "not enough data" message for that range.
6. **Given** the view is opened on mobile, **Then** the layout is
   responsive and scrollable without horizontal overflow.

---

### User Story 5 - Correlation View (Priority: P5)

The user opens the PersOS Correlation view from the command palette.
A leaf view surfaces relationships between metrics over the last 30
or 90 days:

- Bucket-vs-bucket co-movement with a 0-3 day lag window (e.g.,
  "When Recovery-bound drops, Stress-bound drops 2 days later")
- Signal-to-outcome mapping with 0-3 day lag (e.g., "Late caffeine
  dependence signal is followed by Sleep Quality ≤ 2 next day in
  80% of cases")
- Story keyword correlation (optional): days whose story text contains
  a specific word (e.g., "deadline") are highlighted against the
  metric timelines

This view requires at least 14 days of data to produce meaningful
correlations. Below that threshold, it shows a "collecting data"
state with a progress indicator.

**Why this priority**: Correlation is the path to causality insight —
the ultimate goal. It answers "what predicts my bad days?" This is
the highest-value analytical view but depends on sufficient data
accumulation.

**Independent Test**: Create 30 daily notes where "late caffeine
dependence" signal always precedes Sleep Quality ≤ 2 the next day.
Open Correlation view, verify the signal-to-outcome mapping surfaces
this pattern.

**Acceptance Scenarios**:

1. **Given** at least 14 daily entries exist, **When** the user opens
   the Correlation view, **Then** bucket-vs-bucket co-movement
   patterns are displayed.
2. **Given** a signal was flagged on day N and the same bucket scored
   ≤ 2 on any of days N through N+3 in ≥ 60% of occurrences, **Then**
   that signal-to-outcome pattern is surfaced with the most common
   lag noted.
3. **Given** the user types a keyword in the story search field,
   **Then** days containing that keyword are highlighted on the
   metric timelines.
4. **Given** fewer than 14 daily entries exist, **Then** the view
   shows a "collecting data" state with a count of days remaining.
5. **Given** no statistically meaningful correlations are found, **Then**
   the view states "no strong patterns detected" rather than showing
   noise.

---

### User Story 6 - Signal Frequency View (Priority: P6)

The user opens the PersOS Signal Frequency view from the command
palette. A leaf view shows:

- All signals ranked by how often they were flagged (all time and
  last 30 days)
- Which signals tend to cluster together (co-occurrence)
- Signal-to-root-cause mapping: for each frequently flagged signal,
  the associated root causes from the diagnostic tree

This view answers "what keeps going wrong?" and helps the user see
recurring patterns they might not notice day-to-day.

**Why this priority**: Signal frequency is a simpler analysis than
correlation but still highly actionable. If "afternoon crash" is
flagged 4x/week every week, that's a clear pattern worth addressing.

**Independent Test**: Create 30 daily notes where "afternoon crash"
is flagged 20 times and "late caffeine dependence" is flagged 18
times (often together). Open Signal Frequency, verify ranking and
co-occurrence are correct.

**Acceptance Scenarios**:

1. **Given** the user opens the Signal Frequency view, **Then**
   signals are listed in descending order of total flag count.
2. **Given** two signals were flagged on the same day in ≥ 50% of
   their occurrences, **Then** they are shown as a co-occurring
   cluster.
3. **Given** a signal is selected, **Then** the associated root
   causes from the diagnostic tree are displayed.
4. **Given** the user toggles between "all time" and "last 30 days,"
   **Then** the ranking updates accordingly.
5. **Given** no signals have been flagged, **Then** the view shows
   "no signals recorded yet."

---

### User Story 7 - Intervention Tracker (Priority: P7)

The user marks an intervention — a single deliberate change they are
making to address a bottleneck (e.g., "caffeine cutoff at 2pm,"
"added 20 min evening walk"). The intervention is logged with a start
date, a target bucket, and a description. The Intervention Tracker
view then shows:

- Before/after comparison: bucket and metric averages for the 7 days
  before vs. 7 days after the intervention start date
- Target bucket trend since intervention
- An effectiveness verdict: "improved," "no change," or "worsened"
  based on the score delta

This closes the PersOS optimization loop: diagnose → intervene →
measure → decide.

**Why this priority**: Without measurement, interventions are guesses.
This view enforces the PersOS principle of single-variable change
discipline — you mark one change, watch the data, and decide whether
to keep it. It prevents the "stack 8 supplements and learn nothing"
anti-pattern.

**Independent Test**: Mark an intervention targeting Recovery-bound,
create 7 days of pre-data and 7 days of post-data with a known
improvement in that bucket. Open the tracker, verify the before/after
delta and verdict are correct.

**Acceptance Scenarios**:

1. **Given** the user triggers "Add Intervention," **Then** a modal
   asks for a description, target bucket, and start date (default:
   today).
2. **Given** an intervention exists and 7+ days of post-data are
   available, **Then** the tracker shows before/after bucket averages
   and a delta.
3. **Given** the target bucket average improved by ≥ 0.5 points,
   **Then** the verdict is "improved."
4. **Given** the target bucket average changed by < 0.5 in either
   direction, **Then** the verdict is "no change."
5. **Given** the target bucket average worsened by ≥ 0.5, **Then**
   the verdict is "worsened."
6. **Given** fewer than 7 days of post-data exist, **Then** the
   tracker shows "still collecting data" with a count of days
   remaining.
7. **Given** the user has multiple interventions, **Then** they are
   listed chronologically with individual before/after results.

---

### Edge Cases

- What happens when the user closes the check-in modal mid-way?
  Partial data is discarded; no note is written until submission.
- What happens when the vault path for daily notes does not exist?
  The plugin creates the folder automatically.
- What happens when the daily note file already contains other content?
  The plugin appends under a dedicated heading (e.g., `## Daily
  Check-In`) without altering existing content.
- What happens on the first day (no historical data)? Analytics views
  gracefully show "not enough data" rather than erroring.
- What happens when no signals are flagged all week? The dashboard and
  summary report bucket averages only, with no root-cause suggestions.
- What happens when multiple buckets tie for lowest? All tied buckets
  are reported; the user picks which to address first.
- What happens when a metric is skipped because it is not applicable
  that day? It is stored as missing for that date and excluded from
  averages, trends, and correlations.
- What happens when a leaf view is open on mobile and the device
  rotates? The layout reflows responsively.
- What happens when an intervention's target bucket is renamed or
  removed? The intervention retains the original bucket name for
  historical accuracy; the tracker displays it as-is.

## Clarifications

### Session 2026-04-15

- Q: What Markdown format should daily notes use for storing scores, signals, and story? → A: YAML frontmatter for scores and signals (machine-parseable, Dataview-compatible), Markdown body for story text.
- Q: Can users navigate back or skip metrics during check-in? → A: Back + Skip. Users can go back to change a previous answer and skip irrelevant metrics. Skipped metrics are stored as missing and excluded from analytics.
- Q: How many lag days should the Correlation view check for delayed effects? → A: 0-3 day window. Checks same-day plus up to 3 days of delayed effect to catch sleep debt and training recovery lag.
- Q: How should renames of buckets, metrics, and signals affect history? → A: Stable internal IDs preserve continuity; renames update display names only.
- Q: What network and sync behavior should the plugin use? → A: Use Obsidian defaults only; sync rides on existing vault setup, with no plugin-specific telemetry or network sync.
- Q: Where should interventions be stored? → A: Each intervention is stored as its own Markdown note in a dedicated vault folder.
- Q: How should skipped metrics affect analytics? → A: Store skipped metrics as missing for that day and exclude them from averages, trends, and correlations.

## Requirements *(mandatory)*

### Functional Requirements

**Check-In**:

- **FR-001**: System MUST present a sequential questionnaire modal
  walking through metrics grouped by PersOS bucket, each scored 1-5.
- **FR-002**: System MUST adaptively present diagnostic signal
  checkboxes when a metric scores at or below a configurable
  threshold (default: ≤ 2).
- **FR-003**: System MUST include a free-text "story" field as the
  final step of the check-in.
- **FR-004**: System MUST persist each completed check-in using YAML
  frontmatter for scores and flagged signals (machine-parseable,
  Dataview-compatible) and Markdown body for the free-text story.
- **FR-005**: System MUST allow re-opening today's check-in to edit
  scores, signals, and story.
- **FR-006**: System MUST store skipped metrics as missing for that day
  and exclude them from bucket averages, trends, and correlations.

**Configuration**:

- **FR-007**: System MUST provide a settings tab where users can
  configure metrics, signals, buckets, and the signal threshold.
- **FR-008**: System MUST ship with the default PersOS diagnostic
  system (6 buckets, 21 metrics, ~28 signals, root-cause mappings).
- **FR-009**: System MUST preserve historical analytics continuity when
  buckets, metrics, or signals are renamed by keeping stable internal
  identities and treating renames as display-name changes only.

**Analytics — Dashboard**:

- **FR-010**: System MUST provide a Dashboard leaf view showing today's
  scores, 7-day bucket averages, active signals, and bottleneck.
- **FR-011**: Dashboard MUST update live when a new check-in is
  submitted.
- **FR-012**: Dashboard MUST offer a quick-action button to start a
  check-in when none exists for today.

**Analytics — Trends**:

- **FR-013**: System MUST provide a Trend leaf view showing per-metric
  and per-bucket score timelines over 14, 30, or 90 days.
- **FR-014**: Trend view MUST highlight periods of sustained low scores
  (3+ consecutive days ≤ 2 in any metric).
- **FR-015**: Trend view MUST allow the user to drill into a specific
  day's full check-in details.

**Analytics — Correlations**:

- **FR-016**: System MUST provide a Correlation leaf view showing
  bucket-vs-bucket co-movement and signal-to-outcome mappings using
  a 0-3 day lag window (same-day through 3-day delayed effects).
- **FR-017**: Correlation view MUST support story keyword search to
  highlight matching days against metric timelines.
- **FR-018**: Correlation view MUST require a minimum of 14 days of
  data and show a "collecting data" state below that threshold.

**Analytics — Signal Frequency**:

- **FR-019**: System MUST provide a Signal Frequency leaf view ranking
  signals by flag count with co-occurrence clustering.
- **FR-020**: Signal Frequency view MUST show the root causes
  associated with each signal.

**Analytics — Intervention Tracker**:

- **FR-021**: System MUST allow the user to log interventions with a
  description, target bucket, and start date.
- **FR-022**: System MUST provide an Intervention Tracker leaf view
  showing before/after comparisons (7-day windows) and an
  effectiveness verdict.
- **FR-023**: Intervention Tracker MUST enforce single-variable
  discipline by warning if a new intervention is added while a
  previous one has < 7 days of post-data.
- **FR-024**: System MUST persist each intervention as its own
  Markdown note in a dedicated configurable vault folder so it follows
  normal Obsidian file sync behavior.

**Diagnostics**:

- **FR-025**: System MUST detect Recovery-Pipeline-bound condition
  when individual buckets average ≥ 3 but composite averages ≤ 2.
- **FR-026**: System MUST surface root causes from the diagnostic tree
  based on the most frequently flagged signals.
- **FR-027**: System MUST recommend a single-variable intervention
  based on the primary bottleneck bucket.

**Platform**:

- **FR-028**: System MUST register commands in the Obsidian command
  palette for check-in and all analytics views.
- **FR-029**: All leaf views MUST render correctly on both desktop and
  mobile (Android/iOS) Obsidian with responsive layouts.
- **FR-030**: All analytics views MUST render using HTML/CSS only —
  no external charting or visualization libraries.
- **FR-031**: System MUST rely on standard Obsidian vault storage and
  existing user-configured sync behavior rather than implementing
  plugin-specific sync.
- **FR-032**: System MUST not send telemetry or make outbound network
  requests for wellbeing data collection or analytics.

### Key Entities

- **Bucket**: A PersOS capacity-loss category (Recovery-bound,
  Load-bound, Stress-bound, Fuel-bound, Recovery-Pipeline-bound,
  Fault-bound). Has a stable internal ID and a user-editable display
  name. Contains one or more metrics.
- **MetricCategory**: A named dimension to score (e.g., "Sleep
  Quality"). Belongs to a bucket. Has a stable internal ID, a
  user-editable display name, hint text, and fixed 1-5 scale.
  Ordered by user preference within its bucket.
- **Signal**: A binary diagnostic flag associated with a metric (e.g.,
  "High sleep latency"). Has a stable internal ID and a user-editable
  display name. Presented as a checkbox when the parent metric scores
  at or below the signal threshold.
- **RootCause**: A diagnostic explanation linked to one or more signals
  within a bucket (e.g., "Circadian mismatch"). Used in analytics
  views to explain signal patterns.
- **DailyEntry**: A single day's check-in. Contains a date, a map of
  metric-to-score (1-5), optional missing entries for skipped metrics,
  a list of flagged signals, and an optional free-text story. Stored
  as a Markdown file with YAML frontmatter (scores + signals) and body
  text (story). Skipped metrics are excluded from downstream
  analytics.
- **Intervention**: A deliberate single-variable change logged by the
  user. Contains a description, target bucket, start date, and
  (computed) effectiveness verdict. Stored as its own Markdown note
  in a dedicated vault folder.
- **WeeklySummary**: A computed roll-up of the last 7 days. Contains
  per-bucket averages, per-metric averages, signal frequency ranking,
  identified bottleneck, root-cause suggestions, and
  Recovery-Pipeline detection result. Used by Dashboard view.

## PersOS Diagnostic System

The plugin ships with the complete PersOS top-down diagnostic tree.
Three layers work together: **Metrics** (scored daily) feed **Signals**
(flagged adaptively) which map to **Root Causes** (surfaced in
analytics views).

### Recovery-bound

**Metrics** (scored 1-5 daily):

| Metric             | Hint                                              |
|--------------------|---------------------------------------------------|
| Sleep Quality      | How restorative was last night's sleep?            |
| Sleep Duration     | Did you get enough hours of sleep?                 |
| Sleep Regularity   | Did you go to bed/wake up at your usual time?      |
| Energy Stability   | How stable was your energy throughout the day?     |

**Signals** (checkboxes when metric ≤ 2):

- Non-restorative sleep
- Afternoon crash
- Late caffeine dependence
- High sleep latency (>30 min to fall asleep)
- Frequent wakeups

**Root Causes** (surfaced in analytics):

- Insufficient duration
- Poor continuity
- Circadian mismatch
- Late stimulation (caffeine, screens, hard training)

---

### Load-bound

**Metrics** (scored 1-5 daily):

| Metric             | Hint                                              |
|--------------------|---------------------------------------------------|
| Physical Recovery  | How recovered do your body and muscles feel?       |
| Training Quality   | Rate your exercise quality (5=great, 1=very poor)   |
| Training Load      | Was the volume appropriate? (5=just right)         |
| Motivation         | How driven/motivated did you feel today?           |

**Signals** (checkboxes when metric ≤ 2):

- Soreness accumulation
- Performance drop in training
- Motivation drop
- Frequent minor illness/injury
- Weekend collapse (crash on rest days)

**Root Causes** (surfaced in analytics):

- Too much training intensity
- Too little low-intensity movement
- Insufficient deloads

---

### Stress-bound

**Metrics** (scored 1-5 daily):

| Metric             | Hint                                              |
|--------------------|---------------------------------------------------|
| Stress Level       | How calm and in-control did you feel?              |
| Focus & Clarity    | How sharp was your concentration and thinking?     |
| Mood & Patience    | How positive and patient were you today?           |
| Rumination         | How free from racing/looping thoughts? (5=clear)   |
| Wind-Down          | How well did you decompress in the evening?        |

**Signals** (checkboxes when metric ≤ 2):

- Wired-but-tired feeling
- Rumination / looping thoughts
- Poor downshift at night
- Elevated resting HR or BP
- Irritability / short fuse

**Root Causes** (surfaced in analytics):

- Chronic sympathetic activation
- Insufficient decompression
- Cognitive fragmentation (too much context-switching)

---

### Fuel-bound

**Metrics** (scored 1-5 daily):

| Metric             | Hint                                              |
|--------------------|---------------------------------------------------|
| Nutrition Quality  | How well did you eat today?                        |
| Hydration          | Did you drink enough water?                        |
| Appetite Stability | How stable was your appetite? (5=no cravings)      |

**Signals** (checkboxes when metric ≤ 2):

- Low energy around training
- Cravings / compulsive eating
- Shakiness / lightheadedness
- Rebound hunger
- Poor recovery despite adequate sleep

**Root Causes** (surfaced in analytics):

- Low protein
- Mistimed carbs
- Dehydration
- Micronutrient deficiency

---

### Recovery-Pipeline-bound

This bucket has **no dedicated metrics**. It is detected automatically
by cross-bucket analysis in the Dashboard and Correlation views.

**Detection rule**: Individual bucket averages are all ≥ 3 but Overall
Wellbeing average is ≤ 2.

**Signals**:

- Training is fine in isolation
- Work is fine in isolation
- Together they break the system

**Root Cause**:

- Total load exceeds recovery pipeline capacity

---

### Fault-bound (Medical)

**Metrics** (scored 1-5 daily):

| Metric              | Hint                                             |
|---------------------|--------------------------------------------------|
| Soreness / Pain     | How free from pain or discomfort? (5=pain-free)   |
| Symptoms / Illness  | Any illness signs? (5=none, 1=significant)        |
| Medication Effects  | Any side effects impacting you? (5=none)           |

**Signals** (checkboxes when metric ≤ 2):

- Persistent fatigue despite good discipline
- Major change from prior baseline
- Dyspnea / chest symptoms
- Snoring / apnea signs
- Anemia-like symptoms

**Root Causes** (surfaced in analytics — require medical eval):

- Sleep apnea
- Anemia / iron issues
- Endocrine issues (thyroid, hormonal)
- Medication effects
- Pain / chronic inflammation

---

### Composite

| Metric            | Hint                                              |
|-------------------|---------------------------------------------------|
| Overall Wellbeing | Overall, how do you rate today?                    |

No signals. Used for Recovery-Pipeline-bound detection and as a
sanity-check against bucket scores.

---

### System Totals

- **6 buckets** (5 scored + Recovery-Pipeline auto-detected)
- **21 metrics** (scored 1-5 daily)
- **28 signals** (binary checkboxes, shown adaptively)
- **18 root causes** (surfaced in analytics views)

## Analytics Views

All analytics are rendered as **Obsidian leaf views** (sidebar or tab
panes) using HTML/CSS only — no external charting libraries. All views
MUST work on desktop and mobile with responsive layouts.

| View                  | Purpose                               | Min Data  |
|-----------------------|---------------------------------------|-----------|
| Dashboard             | Current state at a glance             | 1 day     |
| Trend                 | Score timelines over 14/30/90 days    | 3 days    |
| Correlation           | Cross-metric & signal-outcome links   | 14 days   |
| Signal Frequency      | Recurring signal patterns             | 1 signal  |
| Intervention Tracker  | Before/after change measurement       | 7+7 days  |

### The PersOS analytical loop

The views form a diagnostic workflow:

1. **Dashboard** — "What's my current state?" → spot the bottleneck
2. **Trend** — "Is it getting better or worse?" → see trajectory
3. **Signal Frequency** — "What keeps going wrong?" → find recurring
   signals
4. **Correlation** — "What predicts my bad days?" → discover causality
5. **Intervention Tracker** — "Did my change work?" → measure and
   decide

This maps directly to the PersOS optimization strategy:
instrument → identify bottleneck → apply one change → evaluate delta.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A daily check-in on a good day (all scores ≥ 3) takes
  under 60 seconds on mobile.
- **SC-002**: A daily check-in on a bad day (some scores ≤ 2 with
  signal expansion) takes under 90 seconds on mobile.
- **SC-003**: Users who check in at least 5 days per week can open
  the Dashboard and correctly identify their current bottleneck
  bucket within 10 seconds.
- **SC-004**: The plugin adds less than 100ms to Obsidian startup time
  on mobile devices.
- **SC-005**: All daily entries are readable as plain Markdown with no
  plugin installed (scores, signals, and story are all human-readable).
- **SC-006**: 90% of first-time users complete a check-in without
  consulting documentation.
- **SC-007**: Recovery-Pipeline-bound detection correctly fires when
  all bucket averages ≥ 3 but composite ≤ 2.
- **SC-008**: The Trend view renders 90 days of data without visible
  lag on mobile devices.
- **SC-009**: The Correlation view surfaces known signal-to-outcome
  patterns with ≥ 60% occurrence rate when 30+ days of data exist.
- **SC-010**: The Intervention Tracker correctly classifies an
  intervention as "improved," "no change," or "worsened" based on
  a ± 0.5-point threshold in the target bucket average.

## Assumptions

- Users have Obsidian installed on at least one platform (desktop or
  mobile). The plugin targets Obsidian's current stable release.
- Daily notes are stored in a configurable subfolder (default:
  `PersOS/daily/`). Users may already use a daily-notes plugin; this
  plugin appends under its own heading to avoid conflicts.
- The 1-5 integer scale is sufficient granularity. Half-points or
  continuous sliders are out of scope for v1.
- Signal threshold (default ≤ 2) is configurable but applies globally.
  Per-metric thresholds are out of scope for v1.
- No cloud sync or external integrations — Obsidian Sync or third-party
  sync handles file distribution; the plugin does not implement its
  own sync layer.
- Analytics views use HTML/CSS rendered in Obsidian leaf views. No
  external charting libraries (D3, Chart.js, etc.) — keeps the bundle
  lightweight and mobile-safe.
- Correlation analysis uses simple co-occurrence frequency, not
  statistical methods (Pearson, Spearman). Sufficient for personal
  pattern detection; not a scientific instrument.
- The plugin does not send notifications or reminders for v1. Users
  trigger the check-in manually.
- Root-cause suggestions are static text from the diagnostic tree, not
  AI-generated. They serve as prompts for the user's own reasoning.
- Interventions are stored as Markdown notes in the vault so they
  follow the same backup and sync model as daily entries.
