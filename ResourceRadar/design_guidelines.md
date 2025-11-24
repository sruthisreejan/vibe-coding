# Design Guidelines: Daily Journal & Habit Tracker

## Design Approach
**Selected Approach:** Design System-Inspired (Notion + Linear + Calm wellness apps)
**Rationale:** Productivity tool requiring clarity, focus, and calm aesthetics that encourage daily use without distraction

## Core Design Principles
1. **Calm Minimalism:** Reduce visual noise to encourage reflection and focus
2. **Breathing Room:** Generous spacing to prevent overwhelming the user
3. **Purposeful Hierarchy:** Clear distinction between primary actions and secondary content
4. **Consistency:** Predictable patterns across all pages for effortless navigation

---

## Typography System

**Font Families:**
- Primary: Inter or System UI Stack (`-apple-system, BlinkMacSystemFont, "Segoe UI"`)
- Journal Content: Georgia or serif for better reading comfort

**Hierarchy:**
- Page Titles: text-3xl, font-semibold
- Section Headings: text-xl, font-medium
- Body Text: text-base, font-normal
- Labels/Metadata: text-sm, font-medium
- Journal Content: text-lg, leading-relaxed (serif font)

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **4, 6, 8, 12, 16** (p-4, m-6, gap-8, py-12, etc.)

**Page Structure:**
- Max-width container: `max-w-4xl mx-auto px-6`
- Vertical page padding: `py-12`
- Section spacing: `space-y-12`
- Component internal padding: `p-6` to `p-8`

**Grid Patterns:**
- Habit grid: 7-column layout for weekly view (one column per day)
- Dashboard cards: Single column on mobile, 2-column on desktop (grid-cols-1 md:grid-cols-2)

---

## Component Library

### Navigation
- Fixed top bar: `h-16`, contains app name and navigation links
- Simple horizontal nav with subtle dividers
- Mobile: Hamburger menu with slide-out drawer

### Cards & Containers
- Rounded corners: `rounded-xl`
- Elevation: Subtle shadow (`shadow-sm` to `shadow-md`)
- Padding: `p-6` or `p-8` for content areas
- Borders: `border border-[neutral-200]` for definition

### Buttons
**Primary Actions:** Full rounded (`rounded-lg`), medium padding (`px-6 py-3`), font-medium
**Secondary Actions:** Outlined style, same sizing
**Icon Buttons:** Square (`w-10 h-10`), centered icon, rounded-md

### Form Elements
- Input fields: `rounded-lg`, `px-4 py-3`, border with focus state
- Textareas (Journal): Larger padding (`p-6`), minimum height (`min-h-[300px]`)
- Date pickers: Inline calendar widget, not dropdown
- Checkboxes (Habits): Large touch targets (`w-6 h-6`), rounded-md

### Dashboard Components

**Summary Cards:**
- Flex container with icon + text
- Gap between elements: `gap-4`
- Internal padding: `p-6`
- Quick action buttons at bottom

**Daily Progress Indicators:**
- Circular progress rings or simple fraction display
- Centered layout with clear typography

### Journal Components

**Entry Editor:**
- Full-width textarea with serif font
- Auto-save indicator (small text below)
- Date selector at top: Calendar icon + formatted date
- Save button: Fixed position or prominently placed

**History View:**
- List of dates with entry previews (first 100 characters)
- Click to expand/navigate
- Visual indicator for "entry exists" vs "no entry"

### Habit Tracking Components

**Habit List (Today's View):**
- Each habit: Checkbox + label in a row
- Spacing: `gap-3` between items
- Large touch targets for checkboxes

**Weekly Grid:**
- Table layout: Habits as rows, days as columns
- Checkmarks or filled circles for completed days
- Header row: M T W T F S S
- Alternating row backgrounds for readability

**Add Habit Form:**
- Inline input with "+ Add Habit" button
- Or modal with input field + save/cancel

### Reminder/Alert Banners
- Top of page positioning (below nav)
- Dismissible with X button
- Padding: `p-4`, rounded corners
- Icon + message + action button layout

---

## Page-Specific Layouts

### Home Dashboard
- Hero section: Welcome message + today's date (py-8)
- Two-column grid on desktop: Journal status card | Habits status card
- Quick action section: Large buttons for "Write Entry" and "Check Habits"
- Stack vertically on mobile with adequate spacing

### Journal Page
- Centered layout with `max-w-3xl`
- Date navigation at top (prev/today/next buttons + date display)
- Entry editor: Full-width, focus on content
- History link: Secondary action in top-right corner
- Auto-save status: Small text below editor

### Journal History
- Timeline or list view
- Each entry: Date heading + preview text + "Read more" link
- Filter/search option at top (optional for MVP, can be placeholder)

### Habits Page
- Add habit section at top: Input + button in flex row
- Active habits list: Each with today's checkbox
- Weekly view below: Grid showing 7-day completion pattern
- Streak indicators: Small badges showing consecutive days

---

## Animations
**Minimal, purposeful only:**
- Checkbox check: Quick scale animation
- Page transitions: Simple fade (150ms)
- Save confirmation: Brief slide-in notification
- Avoid distracting scroll effects

---

## Accessibility
- Focus states: Visible outline on all interactive elements
- Sufficient touch targets: Minimum 44x44px
- Semantic HTML: Proper heading hierarchy, labels for inputs
- Keyboard navigation: Tab order follows visual flow

---

## Icons
**Library:** Heroicons (outline style for consistency)
**Usage:**
- Navigation: Home, Calendar, CheckCircle icons
- Actions: Plus, Check, X, ChevronLeft/Right
- Status: ExclamationCircle for reminders
**Size:** w-5 h-5 for inline, w-6 h-6 for standalone

---

## Images
No hero images required. This is a utility-focused app prioritizing function over visual storytelling. Reserve space for user-generated content (journal entries) rather than decorative imagery.