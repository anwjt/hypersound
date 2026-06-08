import re

with open('src/components/cms/ArtistEditor.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Update imports
code = code.replace(
    "import { Plus, Trash2, Search, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';",
    "import { Plus, Trash2, Search, Loader2, CheckCircle2, AlertTriangle, User, FileText, LinkIcon, Music } from 'lucide-react';"
)

# 2. Add state
code = code.replace(
    "const [activeBioTab, setActiveBioTab] = useState<'th'|'en'|'zh'|'ko'>('th');",
    "const [activeBioTab, setActiveBioTab] = useState<'th'|'en'|'zh'|'ko'>('th');\n  const [activeTab, setActiveTab] = useState<'basic' | 'bio' | 'links' | 'releases'>('basic');"
)

# 3. Create Navigation Tabs and Wrap Form
old_form_start = """      {/* YT Fetcher */}
      <div className="bg-accent/50 p-4 rounded-lg border flex flex-col gap-3">"""

new_form_start = """      {/* Navigation Tabs */}
      <div className="flex border-b overflow-x-auto mb-6">
        <button type="button" onClick={() => setActiveTab('basic')} className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'basic' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}><User className="w-4 h-4" /> Basic Info</button>
        <button type="button" onClick={() => setActiveTab('bio')} className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'bio' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}><FileText className="w-4 h-4" /> Biography</button>
        <button type="button" onClick={() => setActiveTab('links')} className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'links' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}><LinkIcon className="w-4 h-4" /> Links</button>
        <button type="button" onClick={() => setActiveTab('releases')} className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'releases' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}><Music className="w-4 h-4" /> Releases</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className={`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 ${activeTab === 'basic' ? 'block' : 'hidden'}`}>
          {/* YT Fetcher */}
          <div className="bg-accent/50 p-4 rounded-lg border flex flex-col gap-3">"""
code = code.replace(old_form_start, new_form_start)

# Remove the original `<form onSubmit={handleSubmit} className="space-y-6">`
code = code.replace('      <form onSubmit={handleSubmit} className="space-y-6">\n', '        <div className="space-y-6">\n')

# 4. Wrap Bio
bio_start = """        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Label>Full Bio (Multilingual)</Label>"""
bio_rep = """        </div>
        </div>
        </div>

        <div className={`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 ${activeTab === 'bio' ? 'block' : 'hidden'}`}>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label>Full Bio (Multilingual)</Label>"""
code = code.replace(bio_start, bio_rep)

# 5. Wrap Links
links_start = """        <div className="space-y-4 pt-4 border-t">
          <div className="flex items-center justify-between">
            <Label className="text-base">Streaming Platforms</Label>"""
links_rep = """        </div>
        </div>

        <div className={`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 ${activeTab === 'links' ? 'block' : 'hidden'}`}>
          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center justify-between">
              <Label className="text-base">Streaming Platforms</Label>"""
code = code.replace(links_start, links_rep)

# 6. Wrap Releases
releases_start = """        <div className="space-y-4 pt-4 border-t">
          <div className="flex items-center justify-between">
            <Label className="text-base">Manual Releases</Label>"""
releases_rep = """        </div>
        </div>

        <div className={`space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 ${activeTab === 'releases' ? 'block' : 'hidden'}`}>
          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center justify-between">
              <Label className="text-base">Manual Releases</Label>"""
code = code.replace(releases_start, releases_rep)

# 7. Add closing div before form footer
footer_start = """        <div className="flex items-center justify-between pt-6 border-t">"""
footer_rep = """        </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t mt-8">"""
code = code.replace(footer_start, footer_rep)

with open('src/components/cms/ArtistEditor.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
