export const org = 'https://github.com/stormixlabs';
export const clients = ['Claude Code', 'Codex', 'Cursor', 'T3 Code'] as const;

export interface Project {
  symbol: 'In' | 'Vn' | 'Sc' | 'Sk' | 'Tr';
  name: string;
  title: string;
  body: string;
  action: { label: string; href: string };
  source: string;
  worksWith: (typeof clients)[number][];
  also?: string;
  needs: string;
}

export const projects: Project[] = [
  {
    symbol: 'In',
    name: 'ink',
    title: 'Design on the same canvas as your agents',
    body: 'A native design editor for Windows and Mac. Ask for a variation, then edit both versions side by side.',
    action: { label: 'Visit ink', href: 'https://ink.stormix.dev' },
    source: 'https://github.com/Stormix/ink',
    worksWith: ['Claude Code', 'Codex', 'Cursor', 'T3 Code'],
    also: 'Other MCP clients',
    needs: 'Windows or an Apple silicon Mac',
  },
  {
    symbol: 'Vn',
    name: 'vein',
    title: 'See what an edit touches before you make it',
    body: "A code graph that tells Claude Code and Codex what calls what. It's a work in progress, so expect bugs.",
    action: { label: 'Visit vein', href: 'https://vein.stormix.dev' },
    source: 'https://github.com/Stormix/vein',
    worksWith: ['Claude Code', 'Codex', 'T3 Code'],
    needs: 'Windows, Linux or an Apple silicon Mac',
  },
  {
    symbol: 'Sc',
    name: 'sidecanvas',
    title: 'Circle it, press Send, get an answer',
    body: 'A whiteboard for each repo. Your agent sees what you marked and replies on the board.',
    action: { label: 'Visit sidecanvas', href: 'https://sidecanvas.stormix.dev' },
    source: 'https://github.com/Stormix/sidecanvas',
    worksWith: ['Claude Code', 'Codex', 'Cursor', 'T3 Code'],
    also: 'Other MCP clients',
    needs: 'Node 24 or later',
  },
  {
    symbol: 'Sk',
    name: 'sketchup',
    title: 'Edit your SketchUp model by asking',
    body: 'Your AI app can look at, measure and change the model you have open. For SketchUp 2026 and 2027 on Windows.',
    action: {
      label: 'Download',
      href: 'https://github.com/Stormix/sketchup-mcp/releases/latest/download/SketchUp-MCP-Setup-Windows-x64.exe',
    },
    source: 'https://github.com/Stormix/sketchup-mcp',
    worksWith: ['Codex', 'T3 Code'],
    also: 'Claude Desktop',
    needs: 'Windows and SketchUp 2026 or 2027',
  },
  {
    symbol: 'Tr',
    name: 'transcripts',
    title: 'Find that session from last month',
    body: 'Search your Cursor, Claude Code and Codex conversations. It reads the transcripts already on your machine.',
    action: { label: 'Visit transcripts', href: 'https://transcriptsmcp.dev' },
    source: 'https://github.com/Stormix/transcripts-mcp',
    worksWith: ['Claude Code', 'Codex', 'Cursor'],
    also: 'Other MCP clients',
    needs: 'Node 24 or later',
  },
];
