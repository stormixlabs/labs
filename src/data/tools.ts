export const org = 'https://github.com/stormixlabs';

export interface Tool {
  symbol: 'In' | 'Vn' | 'Sc' | 'Sk' | 'Mo' | 'Tr';
  /** Its place in the periodic table: the real one if the symbol exists, otherwise a similar symbol's. */
  number: number;
  name: string;
  title: string;
  body: string;
  /** What it does, for the table on github.com/stormixlabs, which stormixlabs/.github rebuilds daily from this file. */
  summary: string;
  href: string;
  source?: string;
  kind: string;
  needs: string;
}

/** In the order the camera visits them, which is also the order in bench/bench.blood. */
export const tools: Tool[] = [
  {
    symbol: 'In',
    number: 49,
    name: 'ink',
    title: 'I wanted to draw with my agents',
    body: "Ink is a design editor we share. They try a version, I fix it, and we're both on the same canvas.",
    summary: 'A native design editor where you and your coding agents work on the same canvas.',
    href: 'https://ink.stormix.dev',
    source: 'https://github.com/stormixlabs/ink',
    kind: 'Design editor',
    needs: 'Windows, Apple silicon Mac',
  },
  {
    symbol: 'Vn',
    number: 23,
    name: 'vein',
    title: "They kept breaking code they couldn't see",
    body: "Vein shows an agent what a function is attached to before it pulls. It's still rough, so expect bugs.",
    summary: 'A code graph that shows Claude Code and Codex what calls what. Work in progress.',
    href: 'https://vein.stormix.dev',
    source: 'https://github.com/stormixlabs/vein',
    kind: 'Code graph',
    needs: 'Windows, Linux, Apple silicon Mac',
  },
  {
    symbol: 'Sc',
    number: 21,
    name: 'sidecanvas',
    title: 'Some things are quicker to circle',
    body: 'Sidecanvas is a whiteboard for each repo. I mark it up and press Send, and the agent answers on the board.',
    summary: 'A shared whiteboard. Sketch or circle something, press Send, and the agent answers on the board.',
    href: 'https://sidecanvas.stormix.dev',
    source: 'https://github.com/stormixlabs/sidecanvas',
    kind: 'Whiteboard',
    needs: 'Node 24 or later',
  },
  {
    symbol: 'Sk',
    number: 14,
    name: 'sketchup',
    title: "I'd rather ask for a wall than draw one",
    body: 'So my agent can look at the model I have open in SketchUp, measure it and build in it.',
    summary: 'Ask your AI app to look at, measure and edit the model you have open in SketchUp.',
    href: 'https://github.com/stormixlabs/sketchup-mcp',
    kind: 'SketchUp control',
    needs: 'Windows, SketchUp 2026 or 2027',
  },
  {
    symbol: 'Mo',
    number: 42,
    name: 'mortar',
    title: 'I love my architect friends, so I got them a crew',
    body: 'Mortar lets several agents work in the Archicad project they have open, all at once, without undoing each other.',
    summary: 'Several AI agents work in your open Archicad project at once, without undoing each other.',
    href: 'https://github.com/stormixlabs/mortar',
    kind: 'Archicad control',
    needs: 'Windows, Archicad 28',
  },
  {
    symbol: 'Tr',
    number: 73,
    name: 'transcripts',
    title: 'We already solved this last month',
    body: "Transcripts searches every old Claude Code, Codex and Cursor session on my machine, so we don't solve it twice.",
    summary: 'Search your Cursor, Claude Code and Codex conversations from any MCP client.',
    href: 'https://transcriptsmcp.dev',
    source: 'https://github.com/stormixlabs/transcripts-mcp',
    kind: 'Session search',
    needs: 'Node 24 or later',
  },
];
