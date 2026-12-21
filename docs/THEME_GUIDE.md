# Vadim AI - Theme Color Guide

## Brand Colors (Source of Truth)

The project uses a professional green color palette defined in `app/globals.css`:

```css
/* Brand Source of Truth - Simpler Greens */
--sdr-primary: #477956;      /* Main green - Primary actions */
--sdr-secondary: #3B6648;    /* Darker green - Secondary actions */
--sdr-accent: #6FA981;       /* Lighter green - Accents & highlights */
--sdr-background: #F8FAFC;   /* Light gray background */
--sdr-surface: #FFFFFF;      /* White surface */
--sdr-text-primary: #0F172A; /* Dark text */
--sdr-text-secondary: #475569; /* Muted text */
```

## Semantic Color Mapping

These brand colors are mapped to semantic CSS variables:

- `--primary`: Main green (#477956) - Used for primary buttons, active states
- `--secondary`: Darker green (#3B6648) - Used for secondary actions
- `--accent`: Lighter green (#6FA981) - Used for highlights and accents
- `--background`: Light gray (#F8FAFC) - Page background
- `--foreground`: Dark slate (#0F172A) - Main text color
- `--muted-foreground`: Gray (#475569) - Secondary text

## Using Theme Colors in Components

### Method 1: Tailwind Classes (Recommended)
```tsx
// Primary button (green)
<Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
  Click me
</Button>

// Secondary button (darker green)
<Button className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">
  Secondary
</Button>

// Accent button (lighter green)
<Button className="bg-accent hover:bg-accent/90 text-white">
  Accent
</Button>
```

### Method 2: Utility Classes (New)
We've added custom utility classes in `globals.css`:

```tsx
// Primary green button
<button className="btn-primary h-10 px-6 rounded-lg">
  Primary Action
</button>

// Secondary green button (darker)
<button className="btn-secondary h-10 px-6 rounded-lg">
  Secondary Action
</button>

// Success/Accent button
<button className="btn-success h-10 px-6 rounded-lg">
  Success
</button>

// Dark button
<button className="btn-dark h-10 px-6 rounded-lg">
  Dark
</button>

// Outline primary button
<button className="btn-outline-primary h-10 px-6 rounded-lg">
  Outline
</button>
```

## Button Examples from the App

### Add to Sequence Button (Current Implementation)
```tsx
<Button
  onClick={handleAddToSequence}
  disabled={!selectedSequence}
  className="h-10 px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm shadow-md disabled:opacity-50 disabled:cursor-not-allowed gap-2"
>
  <ListPlus className="w-4 h-4" />
  Add to Sequence
</Button>
```

### Add Contacts Button (From Screenshots)
```tsx
<Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
  Add Contacts
</Button>
```

### Save Changes Button (Dark variant)
```tsx
<Button className="bg-foreground hover:bg-foreground/90 text-background">
  Save changes
</Button>
```

## Color Usage Guidelines

1. **Primary Green (#477956)**: Use for main CTAs, active navigation items, primary buttons
2. **Secondary Green (#3B6648)**: Use for secondary actions, hover states on primary elements
3. **Accent Green (#6FA981)**: Use for highlights, success states, badges
4. **Dark (#0F172A)**: Use for high-contrast buttons like "Save", "Submit"
5. **White/Surface**: Use for cards, dialogs, dropdown backgrounds

## Text Colors

```tsx
// Primary text (dark)
<p className="text-foreground">Main content</p>

// Secondary text (muted)
<p className="text-muted-foreground">Helper text</p>

// On primary background (white)
<span className="text-primary-foreground">Text on green</span>
```

## Border Colors

```tsx
// Standard border
<div className="border border-border">...</div>

// Lighter border
<div className="border border-border/40">...</div>

// Primary border
<div className="border border-primary">...</div>
```

## Background Colors

```tsx
// Page background
<div className="bg-background">...</div>

// Card/Surface
<div className="bg-card">...</div>

// Muted background
<div className="bg-muted">...</div>

// Primary background
<div className="bg-primary">...</div>
```

## Custom Scrollbar

Use the `.custom-scrollbar` class for styled scrollbars:

```tsx
<div className="overflow-y-auto custom-scrollbar">
  {/* Content */}
</div>
```

## Dark Mode Support

The theme includes dark mode support. Colors automatically adjust when `.dark` class is applied to the root element.

## Best Practices

1. ✅ **DO**: Use semantic color variables (`bg-primary`, `text-foreground`)
2. ✅ **DO**: Use the new utility classes (`btn-primary`, `btn-secondary`)
3. ✅ **DO**: Use opacity modifiers for hover states (`hover:bg-primary/90`)
4. ❌ **DON'T**: Hardcode hex colors in components
5. ❌ **DON'T**: Use arbitrary colors that don't match the theme

## Quick Reference

| Element | Class | Color |
|---------|-------|-------|
| Primary Button | `bg-primary` | #477956 |
| Secondary Button | `bg-secondary` | #3B6648 |
| Accent Button | `bg-accent` | #6FA981 |
| Dark Button | `bg-foreground` | #0F172A |
| Text | `text-foreground` | #0F172A |
| Muted Text | `text-muted-foreground` | #475569 |
| Border | `border-border` | #E2E8F0 |
| Background | `bg-background` | #F8FAFC |
| Card | `bg-card` | #FFFFFF |
