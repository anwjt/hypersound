const fs = require('fs');

let code = fs.readFileSync('src/components/cms/ArtistEditor.tsx', 'utf-8');

// 1. Update imports
code = code.replace(
    "import { Plus, Trash2, Search, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';",
    "import { Plus, Trash2, Search, Loader2, CheckCircle2, AlertTriangle, User, FileText, LinkIcon, Music } from 'lucide-react';"
);

// 2. Add state
code = code.replace(
    "const [activeBioTab, setActiveBioTab] = useState<'th'|'en'|'zh'|'ko'>('th');",
    "const [activeBioTab, setActiveBioTab] = useState<'th'|'en'|'zh'|'ko'>('th');\n  const [activeTab, setActiveTab] = useState<'basic' | 'bio' | 'links' | 'releases'>('basic');"
);

// 3. Move the form tag up to encompass everything
code = code.replace(
    "      {/* YT Fetcher */}",
    `      {/* Navigation Tabs */}
      <div className="flex border-b overflow-x-auto mb-6">
        <button type="button" onClick={() => setActiveTab('basic')} className={\`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap \${activeTab === 'basic' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}\`}><User className="w-4 h-4" /> Basic Info</button>
        <button type="button" onClick={() => setActiveTab('bio')} className={\`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap \${activeTab === 'bio' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}\`}><FileText className="w-4 h-4" /> Biography</button>
        <button type="button" onClick={() => setActiveTab('links')} className={\`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap \${activeTab === 'links' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}\`}><LinkIcon className="w-4 h-4" /> Links</button>
        <button type="button" onClick={() => setActiveTab('releases')} className={\`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap \${activeTab === 'releases' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}\`}><Music className="w-4 h-4" /> Releases</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className={\`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 \${activeTab === 'basic' ? 'block' : 'hidden'}\`}>
          {/* YT Fetcher */}`
);

code = code.replace(
    /<form onSubmit=\{handleSubmit\} className="space-y-6">/g,
    "<div className=\"space-y-6\">"
);

// We replaced the first one with `<div className="space-y-6">`, wait, no, the FIRST `<form>` we ADDED was replaced by this regex!
// So let's NOT do regex, let's just do exact replacement strings but be mindful of what was added.

// It's safer to build the components:
// Basic: `        <div className="grid grid-cols-2 gap-4">` -> this is where the form originally started.
