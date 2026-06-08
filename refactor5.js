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

// 1. Find the YT Fetcher
const parts = code.split("      {/* YT Fetcher */}");
if (parts.length !== 2) throw new Error("Could not find YT Fetcher");

let beforeYT = parts[0];
let afterYT = "      {/* YT Fetcher */}" + parts[1];

// 2. Insert Tabs Navigation
const tabs = `      {/* Navigation Tabs */}
      <div className="flex border-b overflow-x-auto mb-6">
        <button type="button" onClick={() => setActiveTab('basic')} className={\`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap \${activeTab === 'basic' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}\`}><User className="w-4 h-4" /> Basic Info</button>
        <button type="button" onClick={() => setActiveTab('bio')} className={\`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap \${activeTab === 'bio' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}\`}><FileText className="w-4 h-4" /> Biography</button>
        <button type="button" onClick={() => setActiveTab('links')} className={\`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap \${activeTab === 'links' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}\`}><LinkIcon className="w-4 h-4" /> Links</button>
        <button type="button" onClick={() => setActiveTab('releases')} className={\`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap \${activeTab === 'releases' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}\`}><Music className="w-4 h-4" /> Releases</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className={\`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 \${activeTab === 'basic' ? 'block' : 'hidden'}\`}>
`;

afterYT = tabs + afterYT;

// 3. Remove the original <form> tag
afterYT = afterYT.replace('      <form onSubmit={handleSubmit} className="space-y-6">\n', '        <div className="space-y-6">\n');

// 4. Split for Bio
const bioParts = afterYT.split('        <div className="space-y-4">\n          <div className="flex justify-between items-center">\n            <Label>Full Bio (Multilingual)</Label>'); // actually there's no space-y-4 in original for bio
// wait, the original bio part is:
//         <div className="space-y-2">
//           <Label>Full Bio</Label>
//           <Textarea name="bio" value={formData.bio} onChange={handleChange} rows={6} />
const bioSplit = afterYT.split('        <div className="space-y-2">\n          <Label>Full Bio</Label>');
afterYT = bioSplit[0] + '        </div>\n        </div>\n\n        <div className={`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 ${activeTab === \'bio\' ? \'block\' : \'hidden\'}`}>\n        <div className="space-y-2">\n          <Label>Full Bio</Label>' + bioSplit[1];

// 5. Split for Links
const linksSplit = afterYT.split('        <div className="space-y-4 pt-4 border-t">\n          <div className="flex items-center justify-between">\n            <Label className="text-base">Streaming Platforms</Label>');
afterYT = linksSplit[0] + '        </div>\n\n        <div className={`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 ${activeTab === \'links\' ? \'block\' : \'hidden\'}`}>\n        <div className="space-y-4 pt-4 border-t">\n          <div className="flex items-center justify-between">\n            <Label className="text-base">Streaming Platforms</Label>' + linksSplit[1];

// 6. Split for Releases
const releasesSplit = afterYT.split('        <div className="space-y-4 pt-4 border-t">\n          <div className="flex items-center justify-between">\n            <Label className="text-base">Manual Releases</Label>');
afterYT = releasesSplit[0] + '        </div>\n\n        <div className={`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 ${activeTab === \'releases\' ? \'block\' : \'hidden\'}`}>\n        <div className="space-y-4 pt-4 border-t">\n          <div className="flex items-center justify-between">\n            <Label className="text-base">Manual Releases</Label>' + releasesSplit[1];

// 7. Split for Footer
const footerSplit = afterYT.split('        <div className="flex items-center justify-between pt-6 border-t">');
afterYT = footerSplit[0] + '        </div>\n\n        <div className="flex items-center justify-between pt-6 border-t mt-8">' + footerSplit[1];

// Combine
code = beforeYT + afterYT;

fs.writeFileSync('src/components/cms/ArtistEditor.tsx', code);
