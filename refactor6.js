const fs = require('fs');

let code = fs.readFileSync('src/components/cms/ArtistEditor.tsx', 'utf-8');

code = code.replace(
    "import { Plus, Trash2, Search, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';",
    "import { Plus, Trash2, Search, Loader2, CheckCircle2, AlertTriangle, User, FileText, LinkIcon, Music } from 'lucide-react';"
);

code = code.replace(
    "const [activeBioTab, setActiveBioTab] = useState<'th'|'en'|'zh'|'ko'>('th');",
    "const [activeBioTab, setActiveBioTab] = useState<'th'|'en'|'zh'|'ko'>('th');\n  const [activeTab, setActiveTab] = useState<'basic' | 'bio' | 'links' | 'releases'>('basic');"
);

// 1. Wrap form and add tabs
const formStartStr = '      <form onSubmit={handleSubmit} className="space-y-6">';
const ytFetchStr = '      {/* YT Fetcher */}';

const tabsStr = `      {/* Navigation Tabs */}
      <div className="flex border-b overflow-x-auto mb-6">
        <button type="button" onClick={() => setActiveTab('basic')} className={\`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap \${activeTab === 'basic' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}\`}><User className="w-4 h-4" /> Basic Info</button>
        <button type="button" onClick={() => setActiveTab('bio')} className={\`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap \${activeTab === 'bio' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}\`}><FileText className="w-4 h-4" /> Biography</button>
        <button type="button" onClick={() => setActiveTab('links')} className={\`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap \${activeTab === 'links' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}\`}><LinkIcon className="w-4 h-4" /> Links</button>
        <button type="button" onClick={() => setActiveTab('releases')} className={\`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap \${activeTab === 'releases' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}\`}><Music className="w-4 h-4" /> Releases</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className={\`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 \${activeTab === 'basic' ? 'block' : 'hidden'}\`}>
`;

// we will wrap the whole yt fetcher and the inside of the form in the tabs
let beforeYT = code.substring(0, code.indexOf(ytFetchStr));
let afterYT = code.substring(code.indexOf(ytFetchStr));

afterYT = tabsStr + afterYT;
afterYT = afterYT.replace('      <form onSubmit={handleSubmit} className="space-y-6">\n', '        <div className="space-y-6">\n');

const bioStartStr = '        <div className="space-y-2">\n          <Label>Full Bio</Label>';
let beforeBio = afterYT.substring(0, afterYT.indexOf(bioStartStr));
let afterBio = afterYT.substring(afterYT.indexOf(bioStartStr));

// Close basic tab div, open bio tab div
const bioWrapper = `        </div>
        </div>

        <div className={\`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 \${activeTab === 'bio' ? 'block' : 'hidden'}\`}>
`;
afterBio = bioWrapper + afterBio;

const linksStartStr = '        <div className="space-y-4 pt-4 border-t">\n          <div className="flex items-center justify-between">\n            <Label className="text-base">Streaming Platforms</Label>';
let beforeLinks = afterBio.substring(0, afterBio.indexOf(linksStartStr));
let afterLinks = afterBio.substring(afterBio.indexOf(linksStartStr));

// Close bio tab div, open links tab div
const linksWrapper = `        </div>

        <div className={\`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 \${activeTab === 'links' ? 'block' : 'hidden'}\`}>
`;
afterLinks = linksWrapper + afterLinks;

const releasesStartStr = '        <div className="space-y-4 pt-4 border-t">\n          <div className="flex items-center justify-between">\n            <Label className="text-base">Manual Releases</Label>';
let beforeReleases = afterLinks.substring(0, afterLinks.indexOf(releasesStartStr));
let afterReleases = afterLinks.substring(afterLinks.indexOf(releasesStartStr));

// Close links tab div, open releases tab div
const releasesWrapper = `        </div>

        <div className={\`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 \${activeTab === 'releases' ? 'block' : 'hidden'}\`}>
`;
afterReleases = releasesWrapper + afterReleases;

const footerStartStr = '        <div className="flex items-center justify-between pt-6 border-t">';
let beforeFooter = afterReleases.substring(0, afterReleases.indexOf(footerStartStr));
let afterFooter = afterReleases.substring(afterReleases.indexOf(footerStartStr));

// Close releases tab div, AND close the form wrap
const footerWrapper = `        </div>
        </div>

`;
afterFooter = footerWrapper + afterFooter;

code = beforeYT + beforeBio + beforeLinks + beforeReleases + beforeFooter + afterFooter;

fs.writeFileSync('src/components/cms/ArtistEditor.tsx', code);
