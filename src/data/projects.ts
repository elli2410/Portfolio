export type Project = {
  title: string;
  tag: string;
  description: string;
  stack: string[];
  caseStudyUrl?: string;
  repoUrl?: string;
  // Shown instead of a repo link when the code isn't public yet.
  repoNote?: string;
};

export const projects: Project[] = [
  {
    title: "DDPDS — Dynamic Dark Pattern Detection System",
    tag: "Thesis / Research",
    description:
      "An Android system that detects deceptive mobile ad patterns as they happen — combining a YOLOv11n visual detector, a temporal heuristic engine (H1–H8), and a Contextual Discrepancy Scoring layer.",
    stack: ["Java", "Android", "AccessibilityService", "YOLOv11n", "TensorFlow Lite"],
    repoUrl: "https://github.com/PigZahHot/DarkPattern-Detector",
  },
  {
    title: "CAL-E — RAG Chatbot for the City of Calamba",
    tag: "Final Project",
    description:
      "A retrieval-augmented generation (RAG) chatbot for the City of Calamba that answers residents' questions about city services and information, with a Flask backend and a lightweight static web frontend.",
    stack: ["Python", "Flask", "RAG", "ChromaDB", "scikit-learn", "Groq LLM", "JavaScript", "HTML/CSS"],
    repoUrl: "https://github.com/justhMae/CAL-E_RAG-chatbot",
  },
  {
    title: "Senior High Faculty Display Dashboard",
    tag: "Frontend",
    description:
      "A faculty status display board and admin dashboard — faculty update their status through a Microsoft Teams chatbot, while admins manage records, filter data, view chart-based analytics, and export to CSV/PDF.",
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "shadcn/ui", "Chart.js"],
    repoUrl:
      "https://github.com/appdev-faculty-status-display/Senior-High-Faculty-Display-Dashboard",
  },
];
