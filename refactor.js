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
    "      <form onSubmit={handleSubmit} className=\"space-y-6\">\n",
    "          <div className=\"space-y-6\">\n"
);

// 4. Wrap Bio
let bioStart = "        <div className=\"space-y-4\">\n          <div className=\"flex justify-between items-center\">\n            <Label>Full Bio (Multilingual)</Label>";
let bioReplacement = "        </div>\n        </div>\n\n        <div className={`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 ${activeTab === 'bio' ? 'block' : 'hidden'}`}>\n        <div className=\"space-y-4\">\n          <div className=\"flex justify-between items-center\">\n            <Label>Full Bio (Multilingual)</Label>";
code = code.replace(bioStart, bioReplacement);

// 5. Wrap Links
let linksStart = "        <div className=\"space-y-4 pt-4 border-t\">\n          <div className=\"flex items-center justify-between\">\n            <Label className=\"text-base\">Streaming Platforms</Label>";
let linksReplacement = "        </div>\n\n        <div className={`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 ${activeTab === 'links' ? 'block' : 'hidden'}`}>\n        <div className=\"space-y-4 pt-4\">\n          <div className=\"flex items-center justify-between\">\n            <Label className=\"text-base\">Streaming Platforms</Label>";
code = code.replace(linksStart, linksReplacement);

// 6. Wrap Releases
let releasesStart = "        <div className=\"space-y-4 pt-4 border-t\">\n          <div className=\"flex items-center justify-between\">\n            <Label className=\"text-base\">Manual Releases</Label>";
let releasesReplacement = "        </div>\n\n        <div className={`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 ${activeTab === 'releases' ? 'block' : 'hidden'}`}>\n        <div className=\"space-y-4 pt-4\">\n          <div className=\"flex items-center justify-between\">\n            <Label className=\"text-base\">Manual Releases</Label>";
code = code.replace(releasesStart, releasesReplacement);

// 7. Add closing div before the footer
let footerStart = "        <div className=\"flex items-center justify-between pt-6 border-t\">";
let footerReplacement = "        </div>\n\n        <div className=\"flex items-center justify-between pt-6 border-t mt-8\">";
code = code.replace(footerStart, footerReplacement);

fs.writeFileSync('src/components/cms/ArtistEditor.tsx', code);
console.log('Done!');
