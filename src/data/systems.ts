// SYSTEMS — GitHub pe khule pade teen project. Recruiter ko yahan "kaise banta hai" dikhta hai.
export type System = {
  name: string;
  line: string;                 // ek-do line: kya karta hai
  points: string[];             // chhote, parkhe hue facts
  image: string;
  alt: string;
  code: string;
  codeLabel?: string;           // repo me code na ho, tareeka ho to alag shabd
  demo?: string;
};

export const systems: System[] = [
  {
    name: 'GenAI Illustration Pipeline',
    line: 'An agent that runs a textbook art department. It reads the manuscript, plans each picture, picks the model for the job and checks its own output for print.',
    points: ['Claude Code + MCP', '7 automated print checks', '19 tests in CI', '1,500+ images shipped'],
    image: '/systems/illustration.webp',
    alt: 'Illustrations from science, music and English textbooks made with the pipeline',
    code: 'https://github.com/Kanishk688/genai-illustration-pipeline',
  },
  {
    name: 'Agentic 3D Explainer Pipeline',
    line: 'How the reels on this page are made. Every scene is written as code and rendered, and each visual is timed to the word being spoken.',
    points: ['Blender + three.js', 'Word-level voice timing', 'Not text-to-video'],
    image: '/systems/explainer.webp',
    alt: 'Four frames from a reel where the picture changes with each spoken word',
    code: 'https://github.com/Kanishk688/agentic-3d-explainer-pipeline',
    codeLabel: 'Method on GitHub',
  },
  {
    name: 'Pipeline Builder',
    line: 'A node editor for AI workflows. Drag nodes, connect them, and the backend tells you if the graph has a loop.',
    points: ['React + React Flow', 'FastAPI', '9 node types', '31 tests in CI'],
    image: '/systems/builder.webp',
    alt: 'Pipeline Builder canvas with input, text, LLM and output nodes connected',
    code: 'https://github.com/Kanishk688/react-flow-pipeline-builder',
    demo: 'https://pipeline-builder-l7xv.onrender.com',
  },
];
