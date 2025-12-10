---
name: knowledge-base
description: Build interactive, searchable knowledge bases for technical domains. Use when users request documentation portals, reference guides, wikis, runbooks, or any organized collection of technical knowledge. Supports React-based interactive UIs with search, filtering, categorization, and nested content structures. Ideal for: (1) Platform/DevOps knowledge bases (EKS, Kubernetes, AWS), (2) Engineering runbooks and troubleshooting guides, (3) API documentation portals, (4) Team onboarding materials, (5) Technical reference libraries.
---

# Knowledge Base Builder

Build production-grade, interactive knowledge bases that transform dense technical content into navigable, searchable interfaces.

## Core Architecture

Structure knowledge bases with these layers:

```
Data Layer:     Hierarchical content object with categories → items → content
State Layer:    Search query, active filters, expanded sections, selected item
UI Layer:       Navigation sidebar, content display, search/filter controls
```

## Content Structure Pattern

Organize content as a nested object for easy maintenance and extension:

```javascript
const knowledgeBase = {
  categoryKey: {
    title: "Human-Readable Category Name",
    icon: "◈",  // Visual identifier
    color: "#HEX",  // Category accent color
    items: [
      {
        title: "Item Title",
        tags: ["searchable", "filter-tags"],
        content: `Markdown-formatted content with:
        
**Sections** for organization
• Bullet points for lists
\`code snippets\` inline
\`\`\`
code blocks for examples
\`\`\``
      }
    ]
  }
};
```

## Essential Features

**Search**: Filter across titles, tags, and content body. Debounce input (300ms). Highlight matching terms.

**Tag Filtering**: Extract unique tags across all items. Toggle-based multi-select. Show item counts per tag.

**Category Navigation**: Collapsible sidebar sections. Visual indicators for active category. Item count badges.

**Content Display**: Markdown rendering with syntax highlighting. Copy buttons for code blocks. Anchor links for sections.

## UI Component Structure

```
┌─────────────────────────────────────────────────────┐
│  [Search Input]  [Tag Filters...]                   │
├──────────────┬──────────────────────────────────────┤
│  Categories  │  Content Display                     │
│  ├─ Cat 1    │  ┌────────────────────────────────┐  │
│  │  ├─ Item  │  │ Title                          │  │
│  │  └─ Item  │  │ Tags: [tag1] [tag2]            │  │
│  ├─ Cat 2    │  │                                │  │
│  │  └─ Item  │  │ Rendered markdown content...   │  │
│  └─ Cat 3    │  │                                │  │
│                  └────────────────────────────────┘  │
└──────────────┴──────────────────────────────────────┘
```

## State Management

Use React hooks for state:

```javascript
const [searchQuery, setSearchQuery] = useState('');
const [activeTags, setActiveTags] = useState([]);
const [activeCategory, setActiveCategory] = useState(null);
const [selectedItem, setSelectedItem] = useState(null);

// Memoize filtered results
const filteredItems = useMemo(() => {
  return filterBySearch(filterByTags(items, activeTags), searchQuery);
}, [items, activeTags, searchQuery]);
```

## Content Guidelines by Domain

**Platform Engineering (EKS, K8s, AWS)**:
- Architecture diagrams and component relationships
- CLI commands with copy-to-clipboard
- Troubleshooting decision trees
- Configuration snippets with annotations
- Common error messages and solutions

**API Documentation**:
- Endpoint signatures with parameters
- Request/response examples
- Authentication flows
- Rate limits and error codes

**Runbooks**:
- Step-by-step procedures
- Prerequisites and warnings
- Rollback procedures
- Escalation paths

## Styling Principles

Apply frontend-design skill aesthetics:
- Monospace fonts for technical content (JetBrains Mono, Fira Code)
- High contrast for code blocks (dark background)
- Subtle category color accents
- Generous whitespace in content area
- Compact but scannable sidebar

## Anti-Patterns to Avoid

- Flat list without categorization (unnavigable at scale)
- Search-only without browsing (users don't always know terms)
- Modal popups for content (breaks flow, hides context)
- Pagination instead of virtualization (slow for large datasets)
- No empty states (confusing when filters match nothing)

## Accessibility Requirements

- Keyboard navigation (arrow keys, Enter to select)
- Focus indicators on interactive elements
- ARIA labels for icon-only buttons
- Sufficient color contrast (4.5:1 minimum)
- Screen reader announcements for search results count

## Performance Considerations

For knowledge bases with 100+ items:
- Virtualize long lists (react-window)
- Lazy-load content on selection
- Index content for search (flexsearch)
- Debounce search input
