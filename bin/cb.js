#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const os = require('os');

// Data file location
const DATA_DIR = process.env.CB_DATA_DIR || path.join(os.homedir(), '.content-bank');
const DATA_FILE = path.join(DATA_DIR, 'ideas.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Load ideas
function loadIdeas() {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

// Save ideas
function saveIdeas(ideas) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(ideas, null, 2));
}

// Generate ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// Categories
const CATEGORIES = ['linkedin', 'article', 'talk', 'thread', 'newsletter', 'other'];
const STATUSES = ['idea', 'outline', 'draft', 'review', 'scheduled', 'published', 'archived'];

// Format idea for display
function formatIdea(idea, verbose = false) {
  const status = idea.status.toUpperCase().padEnd(9);
  const cat = idea.category.padEnd(10);
  const tags = idea.tags?.length ? ` #${idea.tags.join(' #')}` : '';
  const created = new Date(idea.created).toLocaleDateString('en-GB');
  
  let output = `  ${idea.id.slice(0, 6)}  [${status}] [${cat}] ${idea.title}${tags}  (${created})`;
  
  if (verbose && idea.hook) {
    output += `\n           Hook: ${idea.hook.substring(0, 80)}${idea.hook.length > 80 ? '...' : ''}`;
  }
  
  return output;
}

// Commands
const commands = {
  add: (args, ideas) => {
    const category = args[0]?.toLowerCase();
    if (!CATEGORIES.includes(category)) {
      console.log(`Usage: cb add <${CATEGORIES.join('|')}> <title> [#tag1 #tag2]`);
      return;
    }
    
    const textParts = args.slice(1);
    const tags = textParts.filter(p => p.startsWith('#')).map(t => t.slice(1));
    const title = textParts.filter(p => !p.startsWith('#')).join(' ');
    
    if (!title) {
      console.log('Please provide a title');
      return;
    }
    
    const idea = {
      id: generateId(),
      title,
      category,
      status: 'idea',
      tags,
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      hook: null,
      outline: null,
      draft: null,
      notes: [],
    };
    
    ideas.push(idea);
    saveIdeas(ideas);
    console.log(`✓ Added ${category}: ${title}`);
    console.log(`  ID: ${idea.id.slice(0, 6)}`);
  },
  
  ls: (args, ideas) => {
    const filter = args[0]?.toLowerCase();
    
    let filtered = ideas;
    
    // Filter by category or status
    if (filter) {
      if (CATEGORIES.includes(filter)) {
        filtered = ideas.filter(i => i.category === filter);
      } else if (STATUSES.includes(filter)) {
        filtered = ideas.filter(i => i.status === filter);
      } else if (filter.startsWith('#')) {
        const tag = filter.slice(1);
        filtered = ideas.filter(i => i.tags?.includes(tag));
      }
    } else {
      // Default: exclude archived and published
      filtered = ideas.filter(i => !['archived', 'published'].includes(i.status));
    }
    
    if (filtered.length === 0) {
      console.log('No ideas found');
      return;
    }
    
    // Group by status
    const byStatus = {};
    for (const idea of filtered) {
      if (!byStatus[idea.status]) byStatus[idea.status] = [];
      byStatus[idea.status].push(idea);
    }
    
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    for (const status of STATUSES) {
      if (byStatus[status]?.length) {
        console.log(`\n${status.toUpperCase()} (${byStatus[status].length}):`);
        byStatus[status].forEach(i => console.log(formatIdea(i)));
      }
    }
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  },
  
  show: (args, ideas) => {
    const idPrefix = args[0];
    if (!idPrefix) {
      console.log('Usage: cb show <id>');
      return;
    }
    
    const idea = ideas.find(i => i.id.startsWith(idPrefix));
    if (!idea) {
      console.log(`Idea not found: ${idPrefix}`);
      return;
    }
    
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`ID:       ${idea.id}`);
    console.log(`Title:    ${idea.title}`);
    console.log(`Category: ${idea.category}`);
    console.log(`Status:   ${idea.status}`);
    console.log(`Tags:     ${idea.tags?.length ? idea.tags.map(t => '#' + t).join(' ') : '(none)'}`);
    console.log(`Created:  ${new Date(idea.created).toLocaleString('en-GB')}`);
    console.log(`Updated:  ${new Date(idea.updated).toLocaleString('en-GB')}`);
    
    if (idea.hook) {
      console.log(`\nHook:\n  ${idea.hook}`);
    }
    if (idea.outline) {
      console.log(`\nOutline:\n  ${idea.outline.replace(/\n/g, '\n  ')}`);
    }
    if (idea.draft) {
      console.log(`\nDraft:\n  ${idea.draft.replace(/\n/g, '\n  ')}`);
    }
    if (idea.notes?.length) {
      console.log(`\nNotes:`);
      idea.notes.forEach((n, i) => console.log(`  ${i + 1}. ${n}`));
    }
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  },
  
  status: (args, ideas) => {
    const [idPrefix, newStatus] = args;
    if (!idPrefix || !newStatus) {
      console.log(`Usage: cb status <id> <${STATUSES.join('|')}>`);
      return;
    }
    
    if (!STATUSES.includes(newStatus.toLowerCase())) {
      console.log(`Status must be: ${STATUSES.join(', ')}`);
      return;
    }
    
    const idea = ideas.find(i => i.id.startsWith(idPrefix));
    if (!idea) {
      console.log(`Idea not found: ${idPrefix}`);
      return;
    }
    
    const old = idea.status;
    idea.status = newStatus.toLowerCase();
    idea.updated = new Date().toISOString();
    saveIdeas(ideas);
    console.log(`✓ ${idea.title}: ${old} → ${idea.status}`);
  },
  
  hook: (args, ideas) => {
    const idPrefix = args[0];
    const hookText = args.slice(1).join(' ');
    
    if (!idPrefix || !hookText) {
      console.log('Usage: cb hook <id> <hook text>');
      return;
    }
    
    const idea = ideas.find(i => i.id.startsWith(idPrefix));
    if (!idea) {
      console.log(`Idea not found: ${idPrefix}`);
      return;
    }
    
    idea.hook = hookText;
    idea.updated = new Date().toISOString();
    saveIdeas(ideas);
    console.log(`✓ Hook added to: ${idea.title}`);
  },
  
  note: (args, ideas) => {
    const idPrefix = args[0];
    const noteText = args.slice(1).join(' ');
    
    if (!idPrefix || !noteText) {
      console.log('Usage: cb note <id> <note text>');
      return;
    }
    
    const idea = ideas.find(i => i.id.startsWith(idPrefix));
    if (!idea) {
      console.log(`Idea not found: ${idPrefix}`);
      return;
    }
    
    if (!idea.notes) idea.notes = [];
    idea.notes.push(noteText);
    idea.updated = new Date().toISOString();
    saveIdeas(ideas);
    console.log(`✓ Note added to: ${idea.title}`);
  },
  
  tag: (args, ideas) => {
    const idPrefix = args[0];
    const newTags = args.slice(1).map(t => t.startsWith('#') ? t.slice(1) : t);
    
    if (!idPrefix || newTags.length === 0) {
      console.log('Usage: cb tag <id> <tag1> [tag2] ...');
      return;
    }
    
    const idea = ideas.find(i => i.id.startsWith(idPrefix));
    if (!idea) {
      console.log(`Idea not found: ${idPrefix}`);
      return;
    }
    
    if (!idea.tags) idea.tags = [];
    idea.tags = [...new Set([...idea.tags, ...newTags])];
    idea.updated = new Date().toISOString();
    saveIdeas(ideas);
    console.log(`✓ Tags updated: ${idea.tags.map(t => '#' + t).join(' ')}`);
  },
  
  find: (args, ideas) => {
    const query = args.join(' ').toLowerCase();
    if (!query) {
      console.log('Usage: cb find <search term>');
      return;
    }
    
    const results = ideas.filter(i => 
      i.title.toLowerCase().includes(query) ||
      i.hook?.toLowerCase().includes(query) ||
      i.tags?.some(t => t.toLowerCase().includes(query))
    );
    
    if (results.length === 0) {
      console.log(`No ideas found matching: ${query}`);
    } else {
      console.log(`\nFound ${results.length} idea(s):`);
      results.forEach(i => console.log(formatIdea(i, true)));
    }
  },
  
  rm: (args, ideas) => {
    const idPrefix = args[0];
    if (!idPrefix) {
      console.log('Usage: cb rm <id>');
      return;
    }
    
    const idx = ideas.findIndex(i => i.id.startsWith(idPrefix));
    if (idx === -1) {
      console.log(`Idea not found: ${idPrefix}`);
      return;
    }
    
    const removed = ideas.splice(idx, 1)[0];
    saveIdeas(ideas);
    console.log(`✓ Removed: ${removed.title}`);
  },
  
  stats: (args, ideas) => {
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('CONTENT BANK STATS\n');
    
    // By status
    console.log('By Status:');
    for (const status of STATUSES) {
      const count = ideas.filter(i => i.status === status).length;
      if (count > 0) {
        console.log(`  ${status.padEnd(12)} ${count}`);
      }
    }
    
    // By category
    console.log('\nBy Category:');
    for (const cat of CATEGORIES) {
      const count = ideas.filter(i => i.category === cat).length;
      if (count > 0) {
        console.log(`  ${cat.padEnd(12)} ${count}`);
      }
    }
    
    // Active (not archived/published)
    const active = ideas.filter(i => !['archived', 'published'].includes(i.status)).length;
    console.log(`\nActive ideas: ${active}`);
    console.log(`Total ideas:  ${ideas.length}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  },
  
  export: (args, ideas) => {
    const idPrefix = args[0];
    if (!idPrefix) {
      console.log('Usage: cb export <id>');
      return;
    }
    
    const idea = ideas.find(i => i.id.startsWith(idPrefix));
    if (!idea) {
      console.log(`Idea not found: ${idPrefix}`);
      return;
    }
    
    // Export as markdown
    let md = `# ${idea.title}\n\n`;
    md += `**Category:** ${idea.category}\n`;
    md += `**Status:** ${idea.status}\n`;
    if (idea.tags?.length) {
      md += `**Tags:** ${idea.tags.map(t => '#' + t).join(' ')}\n`;
    }
    md += `\n---\n\n`;
    
    if (idea.hook) {
      md += `## Hook\n\n${idea.hook}\n\n`;
    }
    if (idea.outline) {
      md += `## Outline\n\n${idea.outline}\n\n`;
    }
    if (idea.draft) {
      md += `## Draft\n\n${idea.draft}\n\n`;
    }
    if (idea.notes?.length) {
      md += `## Notes\n\n`;
      idea.notes.forEach(n => md += `- ${n}\n`);
    }
    
    console.log(md);
  },
  
  help: () => {
    console.log(`
Content Bank - Manage your content ideas pipeline

Commands:
  cb                           List active ideas (by status)
  cb ls [category|status|#tag] List ideas with optional filter
  cb add <category> <title>    Add new idea
  cb show <id>                 Show idea details
  cb status <id> <status>      Update idea status
  cb hook <id> <text>          Set the hook/opening line
  cb note <id> <text>          Add a note
  cb tag <id> <tags...>        Add tags
  cb find <query>              Search ideas
  cb export <id>               Export as markdown
  cb stats                     Show statistics
  cb rm <id>                   Remove idea

Categories: ${CATEGORIES.join(', ')}
Statuses: ${STATUSES.join(' → ')}

Examples:
  cb add linkedin "Why most product specs fail" #product #writing
  cb hook abc123 "I've reviewed 200+ PRDs. 90% make the same mistake."
  cb status abc123 draft
  cb ls linkedin
  cb find product
`);
  },
};

// Main
const args = process.argv.slice(2);
const cmd = args[0]?.toLowerCase() || 'ls';
const ideas = loadIdeas();

if (commands[cmd]) {
  commands[cmd](args.slice(1), ideas);
} else {
  console.log(`Unknown command: ${cmd}`);
  commands.help();
}
