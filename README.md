# Content Bank

A CLI for managing your content ideas pipeline — from spark to published.

## Philosophy

Content creation is a pipeline. Ideas come in bursts; execution is gradual. This tool helps you:

1. **Capture** ideas quickly before they escape
2. **Develop** them through stages (hook → outline → draft)
3. **Track** progress across categories (LinkedIn, talks, articles)
4. **Ship** more by seeing what's in the queue

## Installation

```bash
git clone https://github.com/molty-assistant/content-bank.git
cd content-bank
npm link
```

## Usage

### Add ideas
```bash
cb add linkedin "Why most product specs fail" #product #writing
cb add talk "Building AI assistants that ship" #ai #shipping
cb add article "The compound effect of daily writing"
```

### Develop ideas
```bash
# Set the hook (the attention-grabbing opener)
cb hook abc123 "I've reviewed 200+ PRDs. 90% make the same mistake."

# Add notes as you think
cb note abc123 "Include the 3-part structure example"
cb note abc123 "Link to the PRD template"

# Move through stages
cb status abc123 outline
cb status abc123 draft
cb status abc123 review
cb status abc123 published
```

### Browse and filter
```bash
cb                    # Show active ideas grouped by status
cb ls linkedin        # Filter by category
cb ls draft           # Filter by status
cb ls #product        # Filter by tag
cb find "product"     # Search titles and hooks
cb stats              # Overview statistics
```

### Export
```bash
cb export abc123      # Export idea as markdown
cb show abc123        # Detailed view
```

## Workflow

```
idea → outline → draft → review → scheduled → published
                                          ↘ archived
```

- **idea**: Raw thought, just captured
- **outline**: Structure planned
- **draft**: Written but rough
- **review**: Ready for polish/feedback
- **scheduled**: Ready to publish, waiting for timing
- **published**: Live
- **archived**: Killed or superseded

## Categories

- `linkedin` — LinkedIn posts
- `article` — Long-form articles/blogs
- `talk` — Conference talks, presentations
- `thread` — Twitter/X threads
- `newsletter` — Newsletter editions
- `other` — Everything else

## Data

Ideas stored in `~/.content-bank/ideas.json`. Override with `CB_DATA_DIR` env var.

## License

MIT
